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
} from "antd";
import {
  PlusOutlined,
  UserOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import type { DoctorDto } from "../../types/doctor";
import { doctorApi } from "../../api/doctorApi";

const { Title } = Typography;

const DoctorManagementPage: React.FC = () => {
  const doctors = useLoaderData<DoctorDto[]>();
  const navigate = useNavigate();
  const { message } = App.useApp();

  // 控制 Modal 的狀態
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<DoctorDto | null>(null); // 💡 用來判斷是「新增」還是「編輯」
  const [form] = Form.useForm();

  // 點擊「編輯」按鈕
  const openEditModal = (doctor: DoctorDto) => {
    setEditingDoctor(doctor);
    form.setFieldsValue(doctor); // 💡 自動把當前醫師資料填入表單
    setIsModalOpen(true);
  };

  // 點擊「新增」按鈕
  const openCreateModal = () => {
    setEditingDoctor(null);
    form.resetFields(); // 清空表單
    setIsModalOpen(true);
  };

  // 處理刪除（解雇）
  const handleDelete = async (id: string) => {
    await doctorApi.deleteDoctor(id);
    message.success("醫師資料已成功解雇（軟刪除）");
    navigate("/doctors"); // 刷新畫面資料
  };

  // 表單送出（整合新增與修改）
  const handleFormSubmit = async (values: any) => {
    try {
      if (editingDoctor) {
        // 執行修改
        await doctorApi.updateDoctor(editingDoctor.id, {
          name: values.name,
          title: values.title,
          specialty: values.specialty || null,
          maxNightShifts: values.maxNightShifts,
          isActive: editingDoctor.isActive, // 維持原狀態
        });
        message.success("醫師資料修改成功！");
      } else {
        // 執行新增
        await doctorApi.createDoctor({
          name: values.name,
          title: values.title,
          specialty: values.specialty || null,
          maxNightShifts: values.maxNightShifts,
        });
        message.success("新醫師建立成功！");
      }

      setIsModalOpen(false);
      form.resetFields();
      navigate("/doctors"); // 觸發 loader 刷新
    } catch (error) {
      console.error(error);
      // 錯誤由 Axios 攔截器處理
    }
  };

  const columns = [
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
            onClick={() => openEditModal(record)}
          >
            編輯
          </Button>
          <Popconfirm
            title="確定要解雇這位醫師嗎？"
            description="解雇後該醫師將不再參與未來的自動排班流程。"
            onConfirm={() => handleDelete(record.id)}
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

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          👥 醫師人事管理
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
        >
          新增醫師
        </Button>
      </div>

      <Card size="small">
        <Table
          dataSource={doctors}
          columns={columns}
          rowKey="id"
          pagination={false}
        />
      </Card>

      {/* 智慧雙模對話框 */}
      <Modal
        title={editingDoctor ? "修改醫師資料" : "新增醫師資料"}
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
          initialValues={{ maxNightShifts: 2 }}
        >
          <Form.Item
            name="name"
            label="醫師姓名"
            rules={[{ required: true, message: "請輸入姓名" }]}
          >
            <Input placeholder="例如：黃新進" />
          </Form.Item>
          <Form.Item
            name="title"
            label="職稱"
            rules={[{ required: true, message: "請輸入職稱" }]}
          >
            <Input placeholder="例如：主治醫師、主任" />
          </Form.Item>
          <Form.Item name="specialty" label="專長領域 (選填)">
            <Input placeholder="例如：視網膜、青光眼手術" />
          </Form.Item>
          <Form.Item name="maxNightShifts" label="每週夜診上限限制">
            <InputNumber min={0} max={7} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};

export default DoctorManagementPage;
