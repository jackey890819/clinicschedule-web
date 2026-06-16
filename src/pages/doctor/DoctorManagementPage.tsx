/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import type { CreateDoctorRequest, DoctorDto } from "../../types/doctor";
import { doctorApi } from "../../api/doctorApi";

const { Title } = Typography;

const DoctorManagementPage: React.FC = () => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();

  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<DoctorDto | null>(null);

  const [doctorForm] = Form.useForm();

  const doctorsQuery = useQuery({
    queryKey: ["doctors"],
    queryFn: doctorApi.getDoctors,
    staleTime: 5 * 60 * 1000,
  });

  const createDoctorMutation = useMutation({
    mutationFn: doctorApi.createDoctor,
    onSuccess: async () => {
      message.success("新醫師建立成功！");
      await queryClient.invalidateQueries({ queryKey: ["doctors"] });
      setIsDoctorModalOpen(false);
    },
  });

  const updateDoctorMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateDoctorRequest & { isActive: boolean } }) =>
      doctorApi.updateDoctor(id, data),
    onSuccess: async () => {
      message.success("醫師資料修改成功！");
      await queryClient.invalidateQueries({ queryKey: ["doctors"] });
      setIsDoctorModalOpen(false);
    },
  });

  const deleteDoctorMutation = useMutation({
    mutationFn: doctorApi.deleteDoctor,
    onSuccess: async () => {
      message.success("醫師資料已成功解雇（軟刪除）");
      await queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
  });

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
    await deleteDoctorMutation.mutateAsync(id);
  };

  const handleDoctorSubmit = async (values: CreateDoctorRequest) => {
    const normalizedValues = {
      name: values.name,
      title: values.title,
      specialty: values.specialty ?? null,
      maxNightShifts: values.maxNightShifts ?? 0,
    } satisfies CreateDoctorRequest;

    if (editingDoctor) {
      await updateDoctorMutation.mutateAsync({
        id: editingDoctor.id,
        data: {
          ...normalizedValues,
          isActive: editingDoctor.isActive,
        },
      });
    } else {
      await createDoctorMutation.mutateAsync(normalizedValues);
    }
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

  // ==================== 內容區塊 ====================

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Title level={3} style={{ margin: 0 }}>
        👥 醫師名冊維護
      </Title>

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
          dataSource={doctorsQuery.data ?? []}
          columns={doctorColumns}
          rowKey="id"
          loading={doctorsQuery.isLoading}
          pagination={false}
        />
      </Card>

      {/* 彈窗：醫師資料雙模對話框 */}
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

    </Space>
  );
};

export default DoctorManagementPage;
