/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { useLoaderData, useNavigate } from "react-router";
import {
  Table,
  Button,
  Card,
  Modal,
  Form,
  Input,
  InputNumber,
  Tag,
  Space,
  Typography,
  Popconfirm,
  App,
  Tabs,
  DatePicker,
  Radio,
  Select,
} from "antd";
import {
  PlusOutlined,
  UserOutlined,
  EditOutlined,
  DeleteOutlined,
  CalendarOutlined,
  SmileOutlined,
} from "@ant-design/icons";
import type { DoctorPageData } from "../../routes/loaders";
import type { DoctorDto } from "../../types/doctor";
import type { DoctorLeaveDto } from "../../types/leave";
import { doctorApi } from "../../api/doctorApi";
import type { Dayjs } from "dayjs";

const { Title, Text } = Typography;

const DoctorManagementPage: React.FC = () => {
  // 1. 解構出雙源資料
  const { doctors, leaves } = useLoaderData<DoctorPageData>();
  const navigate = useNavigate();
  const { message } = App.useApp();

  // 狀態管理
  const [activeTab, setActiveTab] = useState("1");
  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<DoctorDto | null>(null);

  const [doctorForm] = Form.useForm();
  const [leaveForm] = Form.useForm();

  // ==================== 醫師名冊邏輯 ====================
  const openEditDoctorModal = (doctor: DoctorDto) => {
    setEditingDoctor(doctor);
    doctorForm.setFieldsValue(doctor);
    setIsDoctorModalOpen(true);
  };

  const openCreateDoctorModal = () => {
    setEditingDoctor(null);
    doctorForm.resetFields();
    setIsDoctorModalOpen(true);
  };

  const handleDeleteDoctor = async (id: string) => {
    await doctorApi.deleteDoctor(id);
    message.success("醫師資料已成功解雇（軟刪除）");
    navigate("/doctors");
  };

  const handleDoctorSubmit = async (values: any) => {
    if (editingDoctor) {
      await doctorApi.updateDoctor(editingDoctor.id, {
        ...values,
        isActive: editingDoctor.isActive,
      });
      message.success("醫師資料修改成功！");
    } else {
      await doctorApi.createDoctor(values);
      message.success("新醫師建立成功！");
    }
    setIsDoctorModalOpen(false);
    navigate("/doctors");
  };

  // ==================== 請假管理邏輯 ====================
  const handleLeaveSubmit = async (values: any) => {
    // 💡 關鍵：將 antd DatePicker 的 dayjs 物件轉換為後端要的 YYYY-MM-DD 字串
    const leaveDateStr = (values.leaveDate as Dayjs).format("YYYY-MM-DD");

    await doctorApi.createLeave({
      doctorId: values.doctorId,
      leaveDate: leaveDateStr,
      period: values.period,
      reason: values.reason || null,
    });

    message.success("醫師請假登錄成功！");
    setIsLeaveModalOpen(false);
    leaveForm.resetFields();
    navigate("/doctors"); // 重新重刷
  };

  const handleCancelLeave = async (id: string) => {
    await doctorApi.cancelLeave(id);
    message.success("請假紀錄已成功撤銷");
    navigate("/doctors");
  };

  // ==================== 表格欄位定義 ====================
  const doctorColumns = [
    {
      title: "姓名",
      dataIndex: "name",
      key: "name",
      render: (text: string) => (
        <>
          <UserOutlined /> {text}
        </>
      ),
    },
    {
      title: "職稱",
      dataIndex: "title",
      key: "title",
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: "專長領域",
      dataIndex: "specialty",
      key: "specialty",
      render: (text: string) => text || "一般眼科",
    },
    {
      title: "每週夜診上限",
      dataIndex: "maxNightShifts",
      key: "maxNightShifts",
      render: (num: number) => `${num} 班`,
    },
    {
      title: "狀態",
      dataIndex: "isActive",
      key: "isActive",
      render: (active: boolean) =>
        active ? (
          <Tag color="success">在職</Tag>
        ) : (
          <Tag color="error">離職</Tag>
        ),
    },
    {
      title: "操作",
      key: "action",
      render: (_: any, record: DoctorDto) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openEditDoctorModal(record)}
          >
            編輯
          </Button>
          <Popconfirm
            title="確定要解雇這位醫師嗎？"
            onConfirm={() => handleDeleteDoctor(record.id)}
            okText="確定"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />}>
              解雇
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const leaveColumns = [
    {
      title: "請假醫師",
      dataIndex: "doctorName",
      key: "doctorName",
      render: (text: string) => <strong>{text}</strong>,
    },
    { title: "請假日期", dataIndex: "leaveDate", key: "leaveDate" },
    {
      title: "請假時段",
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
      title: "事由",
      dataIndex: "reason",
      key: "reason",
      render: (text: string) => text || <Text type="secondary">未填寫</Text>,
    },
    {
      title: "操作",
      key: "action",
      render: (_: any, record: DoctorLeaveDto) => (
        <Popconfirm
          title="確定要撤銷這筆請假嗎？"
          onConfirm={() => handleCancelLeave(record.id)}
          okText="撤銷"
          cancelText="取消"
          okButtonProps={{ danger: true }}
        >
          <Button type="link" danger icon={<DeleteOutlined />}>
            撤銷請假
          </Button>
        </Popconfirm>
      ),
    },
  ];

  // 頁籤內容配置
  const tabItems = [
    {
      key: "1",
      label: "👥 醫師名冊維護",
      children: (
        <Card
          size="small"
          extra={
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreateDoctorModal}
            >
              新增醫師
            </Button>
          }
        >
          <Table
            dataSource={doctors}
            columns={doctorColumns}
            rowKey="id"
            pagination={false}
          />
        </Card>
      ),
    },
    {
      key: "2",
      label: "🏖️ 醫師請假登錄",
      children: (
        <Card
          size="small"
          extra={
            <Button
              type="primary"
              danger
              icon={<CalendarOutlined />}
              onClick={() => setIsLeaveModalOpen(true)}
            >
              登錄請假
            </Button>
          }
        >
          <Table
            dataSource={leaves}
            columns={leaveColumns}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </Card>
      ),
    },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Title level={3} style={{ margin: 0 }}>
        🏥 醫療團隊人事大本營
      </Title>

      {/* antd Tabs 導覽切換 */}
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabItems} />

      {/* 彈窗 A：醫師資料雙模對話框 */}
      <Modal
        title={editingDoctor ? "修改醫師資料" : "新增醫師資料"}
        open={isDoctorModalOpen}
        onCancel={() => setIsDoctorModalOpen(false)}
        onOk={() => doctorForm.submit()}
        okText="儲存"
        cancelText="取消"
      >
        <Form form={doctorForm} layout="vertical" onFinish={handleDoctorSubmit}>
          <Form.Item
            name="name"
            label="醫師姓名"
            rules={[{ required: true, message: "請輸入姓名" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="title"
            label="職稱"
            rules={[{ required: true, message: "請輸入職稱" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="specialty" label="專長領域 (選填)">
            <Input />
          </Form.Item>
          <Form.Item name="maxNightShifts" label="每週夜診上限限制">
            <InputNumber min={0} max={7} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* 彈窗 B：登錄請假對話框 */}
      <Modal
        title="🎯 登錄醫師請假限制"
        open={isLeaveModalOpen}
        onCancel={() => setIsLeaveModalOpen(false)}
        onOk={() => leaveForm.submit()}
        okText="確認送出"
        cancelText="取消"
      >
        <Form
          form={leaveForm}
          layout="vertical"
          onFinish={handleLeaveSubmit}
          initialValues={{ period: "Morning" }}
        >
          <Form.Item
            name="doctorId"
            label="請假醫師"
            rules={[{ required: true, message: "請選擇醫師" }]}
          >
            <Select
              placeholder="請選擇要請假的醫師"
              options={doctors.map((d) => ({ value: d.id, label: d.name }))}
            />
          </Form.Item>
          <Form.Item
            name="leaveDate"
            label="請假日期"
            rules={[{ required: true, message: "請選擇日期" }]}
          >
            <DatePicker
              style={{ width: "100%" }}
              placeholder="選擇請假當天日期"
            />
          </Form.Item>
          <Form.Item name="period" label="請假診次時段">
            <Radio.Group optionType="button" buttonStyle="solid">
              <Radio value="Morning">上午診</Radio>
              <Radio value="Afternoon">下午診</Radio>
              <Radio value="Evening">夜間診</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item name="reason" label="請假事由 / 備註 (選填)">
            <Input placeholder="例如：出國參加眼科學會論壇" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};

export default DoctorManagementPage;
