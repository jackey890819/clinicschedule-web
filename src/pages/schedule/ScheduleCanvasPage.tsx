import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Space,
  Typography,
  Empty,
  App,
  Dropdown,
  Spin,
  Modal,
  Form,
  Select,
  DatePicker,
} from "antd";
import {
  CalendarOutlined,
  ThunderboltOutlined,
  DeleteOutlined,
  EditOutlined,
  MoreOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import type { ScheduleDto } from "../../types/schedule";
import type { DoctorDto } from "../../types/doctor";
import type { TimeSlotDto } from "../../types/timeSlot";
import { scheduleApi } from "../../api/scheduleApi";
import { doctorApi } from "../../api/doctorApi";
import { timeSlotApi } from "../../api/timeSlotApi";
import dayjs, { type Dayjs } from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";

 dayjs.extend(isoWeek);

const { Title, Text } = Typography;

// 💡 補上 value 對照後端 DayOfWeek 列舉 (1=Monday, ..., 6=Saturday)
const DAYS_OF_WEEK = [
  { key: "Monday", label: "週一", value: 1 },
  { key: "Tuesday", label: "週二", value: 2 },
  { key: "Wednesday", label: "週三", value: 3 },
  { key: "Thursday", label: "週四", value: 4 },
  { key: "Friday", label: "週五", value: 5 },
  { key: "Saturday", label: "週六 (上午診)", value: 6 },
];

const PERIODS = [
  { key: "Morning", label: "上午診 (09:00 - 12:00)" },
  { key: "Afternoon", label: "下午診 (14:00 - 17:00)" },
  { key: "Evening", label: "夜間診 (18:30 - 21:00)" },
];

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

  const getTargetDateStr = (
    startOfWeekStr: string,
    dayValue: number,
  ): string => {
    const date = new Date(startOfWeekStr);
    const diff = dayValue - 1; // 週一偏移量為 0
    date.setDate(date.getDate() + diff);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const openEditModal = (schedule: ScheduleDto) => {
    setActiveSchedule(schedule);
    editForm.setFieldsValue({ doctorId: schedule.doctorId });
    setIsEditModalOpen(true);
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
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      {/* 工具列 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          <CalendarOutlined /> 門診排班看板{" "}
          <Text type="secondary" style={{ fontSize: 16 }}>
            ({startDate} 當週)
          </Text>
        </Title>
        <Space>
          <DatePicker
            picker="week"
            format="YYYY-MM-DD"
            value={selectedWeek}
            onChange={(value) => value && setSelectedWeek(value.isoWeekday(1))}
            placeholder="選擇週一日期"
            disabledDate={(current) => current?.isoWeekday() !== 1}
            allowClear={false}
          />
          <Button type="primary" onClick={handleQueryClick}>
            查詢排班
          </Button>
          <Button
            type="primary"
            icon={<ThunderboltOutlined />}
            size="large"
            disabled={schedules.length > 0}
            onClick={handleGenerateClick}
          >
            一鍵自動排班
          </Button>
        </Space>
      </div>

      {schedules.length === 0 ? (
        <Card style={{ padding: "60px 0", textAlign: "center" }}>
          <Empty
            description="當週尚無任何排班草稿資料，請點擊右上方「一鍵自動排班」讓天網引擎運作。"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {PERIODS.map((period) => (
            <Card
              key={period.key}
              title={
                <span style={{ fontWeight: "bold", color: "#1677ff" }}>
                  {period.label}
                </span>
              }
              size="small"
              styles={{ body: { padding: 16 } }}
            >
              <Row style={{ margin: "-8px" }}>
                {DAYS_OF_WEEK.map((day) => {
                  if (day.key === "Saturday" && period.key !== "Morning") {
                    return (
                      <Col
                        key={day.key}
                        xs={24}
                        sm={12}
                        md={8}
                        lg={4}
                        style={{ padding: 8 }}
                      >
                        <div
                          style={{
                            background: "#fafafa",
                            height: "100%",
                            minHeight: 120,
                            borderRadius: 6,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "1px dashed #f0f0f0",
                          }}
                        >
                          <Text type="secondary" disabled>
                            休診
                          </Text>
                        </div>
                      </Col>
                    );
                  }

                  // 💡 1. 先算出這一個 Column 交叉點對應的精確日期
                  const currentParamsDate = getTargetDateStr(
                    startDate,
                    day.value,
                  );

                  // 💡 2. 找出這個星期幾、這個時段，資料庫規定「應該要開哪些診間」(TimeSlot 範本地圖)
                  const matchingSlots = timeSlots.filter(
                    (ts) =>
                      ts.dayOfWeek === day.value && ts.period === period.key,
                  );

                  return (
                    <Col
                      key={day.key}
                      xs={24}
                      sm={12}
                      md={8}
                      lg={4}
                      style={{ padding: 8 }}
                    >
                      <div
                        style={{
                          background: "#f8fafc",
                          padding: 8,
                          borderRadius: 6,
                          minHeight: 120,
                          border: "1px solid #e2e8f0",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: "bold",
                            marginBottom: 8,
                            color: "#64748b",
                            borderBottom: "1px solid #e2e8f0",
                            paddingBottom: 4,
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <span>{day.label}</span>
                          <span style={{ fontWeight: "normal", fontSize: 11 }}>
                            {currentParamsDate.substring(5)}
                          </span>
                        </div>

                        <Space
                          direction="vertical"
                          style={{ width: "100%", flex: 1 }}
                          size={6}
                        >
                          {matchingSlots.map((slot) => {
                            // 💡 3. 比對目前從後端撈出來的班表，這間診間這天有沒有排醫生？
                            const sch = schedules.find(
                              (s) =>
                                s.slotId === slot.id &&
                                s.scheduleDate === currentParamsDate,
                            );

                            if (sch) {
                              // 有排班：渲染漂亮的下拉式選單醫生卡片
                              const actionMenu = {
                                items: [
                                  {
                                    key: "edit",
                                    label: "變更負責醫師",
                                    icon: <EditOutlined />,
                                    onClick: () => openEditModal(sch),
                                  },
                                  {
                                    key: "delete",
                                    label: "取消此班門診",
                                    icon: <DeleteOutlined />,
                                    danger: true,
                                    onClick: () => handleCancelSchedule(sch.id),
                                  },
                                ],
                              };

                              return (
                                <Dropdown
                                  key={sch.id}
                                  menu={actionMenu}
                                  trigger={["click"]}
                                >
                                  <div
                                    style={{
                                      background: "#fff",
                                      border: sch.isDraft
                                        ? "1px dashed #b4bfcd"
                                        : "1px solid #91caff",
                                      padding: "8px",
                                      borderRadius: 4,
                                      cursor: "pointer",
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                      }}
                                    >
                                      <Text strong style={{ fontSize: 13 }}>
                                        {sch.doctorName}
                                      </Text>
                                      <Tag
                                        color="blue"
                                        style={{
                                          fontSize: 10,
                                          margin: 0,
                                          padding: "0 4px",
                                        }}
                                      >
                                        {slot.roomType.replace(
                                          "Clinic_",
                                          "診間",
                                        )}
                                      </Tag>
                                    </div>
                                    <div
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginTop: 4,
                                      }}
                                    >
                                      <Text
                                        type="secondary"
                                        style={{ fontSize: 11 }}
                                      >
                                        {sch.doctorTitle}
                                      </Text>
                                      <MoreOutlined
                                        style={{ color: "#bfbfbf" }}
                                      />
                                    </div>
                                  </div>
                                </Dropdown>
                              );
                            } else {
                              // 💡 4. 沒排班 (或是剛剛被秘書刪除的空位)：渲染高質感的手動補班按鈕
                              return (
                                <Button
                                  key={slot.id}
                                  type="dashed"
                                  block
                                  size="small"
                                  icon={<PlusOutlined />}
                                  style={{
                                    fontSize: 11,
                                    color: "#8c8c8c",
                                    height: 48,
                                    borderRadius: 4,
                                  }}
                                  onClick={() => {
                                    setActiveSlot({
                                      slot,
                                      dateStr: currentParamsDate,
                                    });
                                    addForm.resetFields();
                                    setIsAddModalOpen(true);
                                  }}
                                >
                                  補班{" "}
                                  {slot.roomType.replace("Clinic_", "診間")}
                                </Button>
                              );
                            }
                          })}
                        </Space>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </Card>
          ))}
        </div>
      )}

      {/* 彈窗 A：微調變更醫師 */}
      <Modal
        title="🔄 手動微調：變更負責醫師"
        open={isEditModalOpen}
        onCancel={() => setIsEditModalOpen(false)}
        onOk={() => editForm.submit()}
        okText="確認更改"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" onFinish={handleUpdateSubmit}>
          <Form.Item
            name="doctorId"
            label="指派新醫師"
            rules={[{ required: true, message: "請選擇接班醫師" }]}
          >
            <Select
              placeholder="請選擇接班醫師"
              options={doctors.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.title})`,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* 彈窗 B：手動補班 (新增排班) */}
      <Modal
        title="➕ 手動加開門診排班"
        open={isAddModalOpen}
        onCancel={() => setIsAddModalOpen(false)}
        onOk={() => addForm.submit()}
        okText="指派醫師進駐"
        cancelText="取消"
      >
        <div
          style={{
            marginBottom: 16,
            background: "#e6f7ff",
            padding: 12,
            borderRadius: 6,
            border: "1px solid #91caff",
          }}
        >
          <Text type="secondary">加開診次定位：</Text>
          <div style={{ marginTop: 4, fontWeight: "bold", color: "#0050b3" }}>
            {activeSlot &&
              `${activeSlot.dateStr} (${activeSlot.slot.period === "Morning" ? "上午診" : activeSlot.slot.period === "Afternoon" ? "下午診" : "夜間診"}) ── ${activeSlot.slot.roomType.replace("Clinic_", "診間")}`}
          </div>
        </div>
        <Form form={addForm} layout="vertical" onFinish={handleAddSubmit}>
          <Form.Item
            name="doctorId"
            label="指派負責醫師"
            rules={[{ required: true, message: "請選擇看診醫師" }]}
          >
            <Select
              placeholder="請選擇負責這場門診的醫師"
              options={doctors.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.title})`,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
    </Spin>
  );
};

export default ScheduleCanvasPage;
