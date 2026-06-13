import React, { useState } from "react";
import { useLoaderData, useNavigate } from "react-router";
import {
  Table,
  Card,
  Tag,
  Typography,
  Space,
  Button,
  Modal,
  Form,
  Select,
  Radio,
  Input,
  InputNumber,
  Popconfirm,
  App,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import type { TimeSlotDto } from "../../types/timeSlot";
import { timeSlotApi } from "../../api/timeSlotApi";

const { Title, Text } = Typography;

const WEEKDAYS = [
  { value: 1, label: "週一" },
  { value: 2, label: "週二" },
  { value: 3, label: "週三" },
  { value: 4, label: "週四" },
  { value: 5, label: "週五" },
  { value: 6, label: "週六" },
  { value: 0, label: "週日" }, // C# DayOfWeek Sunday = 0
];

const WEEKDAY_LABELS = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

const TimeSlotTemplatePage: React.FC = () => {
  const timeSlots = useLoaderData<TimeSlotDto[]>();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm();

  // 狀態管理
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimeSlotDto | null>(null);

  // 排序邏輯：先依星期排序，再依時段權重排序
  const sortedSlots = [...timeSlots].sort((a, b) => {
    if (a.dayOfWeek !== b.dayOfWeek) {
      // 讓週日(0)排在最後面，符合台灣習慣
      const dayA = a.dayOfWeek === 0 ? 7 : a.dayOfWeek;
      const dayB = b.dayOfWeek === 0 ? 7 : b.dayOfWeek;
      return dayA - dayB;
    }
    const periodWeight = { Morning: 1, Afternoon: 2, Evening: 3 };
    return periodWeight[a.period] - periodWeight[b.period];
  });

  // 開啟新增模式
  const openCreateModal = () => {
    setEditingSlot(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  // 開啟編輯模式
  const openEditModal = (slot: TimeSlotDto) => {
    setEditingSlot(slot);
    form.setFieldsValue(slot); // 自動將該列資料填入表單
    setIsModalOpen(true);
  };

  // 處理刪除
  const handleDelete = async (id: string) => {
    await timeSlotApi.deleteTimeSlot(id);
    message.success("時段範本已成功刪除");
    navigate("/timeslots"); // 刷新 React Router 數據流
  };

  // 處理表單提交 (整合新增與修改)
  const handleFormSubmit = async (values: any) => {
    try {
      if (editingSlot) {
        await timeSlotApi.updateTimeSlot(editingSlot.id, values);
        message.success("時段範本更新成功！");
      } else {
        await timeSlotApi.createTimeSlot(values);
        message.success("全新時段範本建立成功！");
      }
      setIsModalOpen(false);
      form.resetFields();
      navigate("/timeslots"); // 觸發 Loader 背景重新載入
    } catch (error) {
      // 錯誤已由 Axios 攔截器處理
    }
  };

  const columns = [
    {
      title: "星期",
      dataIndex: "dayOfWeek",
      key: "dayOfWeek",
      render: (day: number) => <strong>{WEEKDAY_LABELS[day]}</strong>,
    },
    {
      title: "時段",
      dataIndex: "period",
      key: "period",
      render: (p: string) => {
        const colors = {
          Morning: "orange",
          Afternoon: "blue",
          Evening: "purple",
        };
        const labels = {
          Morning: "上午診",
          Afternoon: "下午診",
          Evening: "夜間診",
        };
        return (
          <Tag color={colors[p as keyof typeof colors]}>
            {labels[p as keyof typeof labels]}
          </Tag>
        );
      },
    },
    {
      title: "診間 / 空間位置",
      dataIndex: "roomType",
      key: "roomType",
      render: (room: string) => <Text code>{room}</Text>,
    },
    {
      title: "需配置醫師數",
      dataIndex: "maxDoctors",
      key: "maxDoctors",
      render: (num: number) => `${num} 名`,
    },
    {
      title: "操作",
      key: "action",
      render: (_: any, record: TimeSlotDto) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          >
            編輯
          </Button>
          <Popconfirm
            title="確定要刪除這個常態時段嗎？"
            description="刪除後，未來新生成的週班表將不再包含此診次空間。"
            onConfirm={() => handleDelete(record.id)}
            okText="確定"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />}>
              刪除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0 }}>
            <SettingOutlined /> 常態診表範本設定
          </Title>
          <Text type="secondary">
            此處定義每週循環的常態門診基礎骨架（目前共 {timeSlots.length}{" "}
            個常態時段）
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          新增時段範本
        </Button>
      </div>

      <Card size="small">
        <Table
          dataSource={sortedSlots}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* 雙模表單對話框 */}
      <Modal
        title={editingSlot ? "⚙️ 修改時段範本" : "✨ 新增時段範本"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        okText="儲存"
        cancelText="取消"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFormSubmit}
          initialValues={{ period: "Morning", maxDoctors: 1 }}
        >
          <Form.Item
            name="dayOfWeek"
            label="星期"
            rules={[{ required: true, message: "請選擇星期" }]}
          >
            <Select placeholder="請選擇星期" options={WEEKDAYS} />
          </Form.Item>

          <Form.Item name="period" label="時段規則">
            <Radio.Group optionType="button" buttonStyle="solid">
              <Radio value="Morning">上午診</Radio>
              <Radio value="Afternoon">下午診</Radio>
              <Radio value="Evening">夜間診</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            name="roomType"
            label="診間代碼 / 空間名稱"
            rules={[
              { required: true, message: "請輸入空間代碼，如 Clinic_03" },
            ]}
          >
            <Input placeholder="例如：Clinic_03、OR_02" />
          </Form.Item>

          <Form.Item
            name="maxDoctors"
            label="該時段所需看診醫師人數"
            rules={[{ required: true, message: "請指定人數" }]}
          >
            <InputNumber min={1} max={5} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};

export default TimeSlotTemplatePage;
