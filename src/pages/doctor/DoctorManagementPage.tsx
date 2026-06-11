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
} from "antd";
import { PlusOutlined, UserOutlined } from "@ant-design/icons";
import type { DoctorDto } from "../../types/doctor";
import { doctorApi } from "../../api/doctorApi";

const { Title } = Typography;

const DoctorManagementPage: React.FC = () => {
  const doctors = useLoaderData<DoctorDto[]>();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();

  // 欄位定義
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
  ];

  const handleCreateDoctor = async (values: any) => {
    await doctorApi.createDoctor({
      name: values.name,
      title: values.title,
      specialty: values.specialty || null,
      maxNightShifts: values.maxNightShifts,
    });
    setIsModalOpen(false);
    form.resetFields();
    navigate("/doctors"); // 刷新路由資料
  };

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
          onClick={() => setIsModalOpen(true)}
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

      {/* 新增醫師對話框 */}
      <Modal
        title="新增醫師資料"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreateDoctor}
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
