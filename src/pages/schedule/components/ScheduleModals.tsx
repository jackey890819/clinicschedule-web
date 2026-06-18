import React from "react";
import { Form, Modal, Select, Typography } from "antd";
import type { DoctorDto } from "../../../types/doctor";
import type { TimeSlotDto } from "../../../types/timeSlot";

const { Text } = Typography;

interface ScheduleModalsProps {
  doctors: DoctorDto[];
  isEditModalOpen: boolean;
  isAddModalOpen: boolean;
  activeSlot: { slot: TimeSlotDto; dateStr: string } | null;
  editForm: any;
  addForm: any;
  onCloseEdit: () => void;
  onCloseAdd: () => void;
  onEditSubmit: (values: { doctorId: string }) => void;
  onAddSubmit: (values: { doctorId: string }) => void;
}

const ScheduleModals: React.FC<ScheduleModalsProps> = ({
  doctors,
  isEditModalOpen,
  isAddModalOpen,
  activeSlot,
  editForm,
  addForm,
  onCloseEdit,
  onCloseAdd,
  onEditSubmit,
  onAddSubmit,
}) => {
  return (
    <>
      <Modal
        title="🔄 手動微調：變更負責醫師"
        open={isEditModalOpen}
        onCancel={onCloseEdit}
        onOk={() => editForm.submit()}
        okText="確認更改"
        cancelText="取消"
      >
        <Form form={editForm} layout="vertical" onFinish={onEditSubmit}>
          <Form.Item
            name="doctorId"
            label="指派新醫師"
            rules={[{ required: true, message: "請選擇接班醫師" }]}
          >
            <Select
              placeholder="請選擇接班醫師"
              options={doctors.map((d) => ({ value: d.id, label: `${d.name} (${d.title})` }))}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="➕ 手動加開門診排班"
        open={isAddModalOpen}
        onCancel={onCloseAdd}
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
        <Form form={addForm} layout="vertical" onFinish={onAddSubmit}>
          <Form.Item
            name="doctorId"
            label="指派負責醫師"
            rules={[{ required: true, message: "請選擇看診醫師" }]}
          >
            <Select
              placeholder="請選擇負責這場門診的醫師"
              options={doctors.map((d) => ({ value: d.id, label: `${d.name} (${d.title})` }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default ScheduleModals;
