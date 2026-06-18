import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Empty, App, Spin, Form } from "antd";
import ScheduleToolbar from "./components/ScheduleToolbar";
import ScheduleCanvasBoard from "./components/ScheduleCanvasBoard";
import ScheduleModals from "./components/ScheduleModals";
import type { ScheduleDto } from "../../types/schedule";
import type { DoctorDto } from "../../types/doctor";
import type { TimeSlotDto } from "../../types/timeSlot";
import { scheduleApi } from "../../api/scheduleApi";
import { doctorApi } from "../../api/doctorApi";
import { timeSlotApi } from "../../api/timeSlotApi";
import dayjs, { type Dayjs } from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";

 dayjs.extend(isoWeek);


interface ScheduleFormValues {
  doctorId: string;
}

interface SchedulePageData {
  schedules: ScheduleDto[];
  doctors: DoctorDto[];
  timeSlots: TimeSlotDto[];
  startDate: string;
  endDate: string;
}

const ScheduleCanvasPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedWeek, setSelectedWeek] = useState<Dayjs>(() =>
    dayjs(searchParams.get("startDate") || "2026-06-15"),
  );
  const [pageData, setPageData] = useState<SchedulePageData>({
    schedules: [],
    doctors: [],
    timeSlots: [],
    startDate: searchParams.get("startDate") || "2026-06-15",
    endDate: searchParams.get("endDate") || "2026-06-21",
  });
  const [loading, setLoading] = useState(true);
  const { message, modal } = App.useApp();
  const { schedules, doctors, timeSlots, startDate, endDate } = pageData;

  const [editForm] = Form.useForm();
  const [addForm] = Form.useForm();

  // 狀態管理
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeSchedule, setActiveSchedule] = useState<ScheduleDto | null>(
    null,
  );
  const [activeSlot, setActiveSlot] = useState<{
    slot: TimeSlotDto;
    dateStr: string;
  } | null>(null);

  const loadPageData = async (startDate: string, endDate: string) => {
    setLoading(true);

    try {
      const [schedules, doctorsResponse, timeSlots] = await Promise.all([
        scheduleApi.getSchedules(startDate, endDate),
        doctorApi.getDoctors(),
        timeSlotApi.getTimeSlots(),
      ]);

      setPageData({
        schedules,
        doctors: doctorsResponse.items ?? [],
        timeSlots,
        startDate,
        endDate,
      });
    } catch (error) {
      console.error(error);
      setPageData({
        schedules: [],
        doctors: [],
        timeSlots: [],
        startDate,
        endDate,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const startDate = searchParams.get("startDate") || "2026-06-15";
    const endDate =
      searchParams.get("endDate") ||
      dayjs(startDate).add(6, "day").format("YYYY-MM-DD");

    const timer = window.setTimeout(() => {
      void loadPageData(startDate, endDate);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [searchParams]);

  // 💡 核心輔助演算法：根據「週一基準日」與「星期幾的偏移量」推算精準的 YYYY-MM-DD
  const getWeekRange = (weekValue: Dayjs) => {
    const monday = weekValue.isoWeekday(1);
    const startDate = monday.format("YYYY-MM-DD");
    const endDate = monday.add(6, "day").format("YYYY-MM-DD");

    return { startDate, endDate };
  };

  const openEditModal = (schedule: ScheduleDto) => {
    setActiveSchedule(schedule);
    editForm.setFieldsValue({ doctorId: schedule.doctorId });
    setIsEditModalOpen(true);
  };

  const openAddModal = (slot: TimeSlotDto, dateStr: string) => {
    setActiveSlot({ slot, dateStr });
    addForm.resetFields();
    setIsAddModalOpen(true);
  };

  const handleQueryClick = () => {
    const { startDate, endDate } = getWeekRange(selectedWeek);
    setSearchParams({ startDate, endDate });
  };

  const handleGenerateClick = async () => {
    const { startDate, endDate } = getWeekRange(selectedWeek);
    await scheduleApi.generateWeeklySchedule({ startOfWeek: startDate });
    message.success("✨ 演算法排班成功！正在更新畫布...");
    await loadPageData(startDate, endDate);
    setSearchParams({ startDate, endDate });
  };

  const handleCancelSchedule = (id: string) => {
    modal.confirm({
      title: "確定要取消這一診的排班嗎？",
      okText: "確定取消",
      okButtonProps: { danger: true },
      cancelText: "取消",
      onOk: async () => {
        await scheduleApi.deleteSchedule(id);
        message.success("該診次已成功取消");
        await loadPageData(startDate, endDate);
        setSearchParams({ startDate, endDate });
      },
    });
  };

  const handleUpdateSubmit = async (values: ScheduleFormValues) => {
    if (!activeSchedule) return;
    await scheduleApi.updateSchedule(activeSchedule.id, {
      doctorId: values.doctorId,
      isDraft: activeSchedule.isDraft,
    });
    message.success("班表負責醫師微調成功！");
    setIsEditModalOpen(false);
    await loadPageData(startDate, endDate);
    setSearchParams({ startDate, endDate });
  };

  // 👇 新增：送出單筆手動補班
  const handleAddSubmit = async (values: ScheduleFormValues) => {
    if (!activeSlot) return;
    await scheduleApi.createSchedule({
      scheduleDate: activeSlot.dateStr,
      slotId: activeSlot.slot.id,
      doctorId: values.doctorId,
    });
    message.success("手動加開門診指派成功！");
    setIsAddModalOpen(false);
    addForm.resetFields();
    await loadPageData(startDate, endDate);
    setSearchParams({ startDate, endDate });
  };

  return (
    <Spin spinning={loading}>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <ScheduleToolbar
          startDate={startDate}
          selectedWeek={selectedWeek}
          onWeekChange={(value) => setSelectedWeek(value.isoWeekday(1))}
          onQuery={handleQueryClick}
          onGenerate={handleGenerateClick}
          hasSchedules={schedules.length > 0}
        />

        {schedules.length === 0 ? (
          <Empty
            description="當週尚無任何排班草稿資料，請點擊右上方「一鍵自動排班」讓天網引擎運作。"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <ScheduleCanvasBoard
            schedules={schedules}
            timeSlots={timeSlots}
            startDate={startDate}
            onEditSchedule={openEditModal}
            onCancelSchedule={handleCancelSchedule}
            onOpenAddModal={openAddModal}
          />
        )}

        <ScheduleModals
          doctors={doctors}
          isEditModalOpen={isEditModalOpen}
          isAddModalOpen={isAddModalOpen}
          activeSlot={activeSlot}
          editForm={editForm}
          addForm={addForm}
          onCloseEdit={() => setIsEditModalOpen(false)}
          onCloseAdd={() => setIsAddModalOpen(false)}
          onEditSubmit={handleUpdateSubmit}
          onAddSubmit={handleAddSubmit}
        />
      </div>
    </Spin>
  );
};

export default ScheduleCanvasPage;
