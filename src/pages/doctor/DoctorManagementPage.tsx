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
  Select,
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
  SearchOutlined,
  ClearOutlined,
} from "@ant-design/icons";
import type { CreateDoctorRequest, DoctorDto } from "../../types/doctor";
import { doctorApi } from "../../api/doctorApi";

const { Title } = Typography;

const DoctorManagementPage: React.FC = () => {
  const { message } = App.useApp();
  const queryClient = useQueryClient();

  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<DoctorDto | null>(null);
  const defaultFilters = {
    name: "",
    title: "",
    specialty: "",
    isActive: undefined as boolean | undefined,
  };

  const [draftFilters, setDraftFilters] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<string | undefined>(undefined);
  const [sortDirection, setSortDirection] = useState<
    "asc" | "desc" | undefined
  >(undefined);
  const [appliedPage, setAppliedPage] = useState(1);
  const [appliedPageSize, setAppliedPageSize] = useState(10);
  const [appliedSortBy, setAppliedSortBy] = useState<string | undefined>(
    undefined,
  );
  const [appliedSortDirection, setAppliedSortDirection] = useState<
    "asc" | "desc" | undefined
  >(undefined);

  const [doctorForm] = Form.useForm();
  const [filterForm] = Form.useForm();

  const doctorsQuery = useQuery({
    queryKey: [
      "doctors",
      appliedFilters,
      appliedPage,
      appliedPageSize,
      appliedSortBy,
      appliedSortDirection,
    ],
    queryFn: () =>
      doctorApi.getDoctors({
        name: appliedFilters.name,
        title: appliedFilters.title,
        specialty: appliedFilters.specialty,
        isActive: appliedFilters.isActive,
        page: appliedPage,
        pageSize: appliedPageSize,
        sortBy: appliedSortBy,
        sortDirection: appliedSortDirection,
      }),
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
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: CreateDoctorRequest & { isActive: boolean };
    }) => doctorApi.updateDoctor(id, data),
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

  const handleResetFilters = () => {
    filterForm.resetFields();
    setDraftFilters(defaultFilters);
    setPage(1);
    setPageSize(10);
    setSortBy(undefined);
    setSortDirection(undefined);
  };

  const handleSearch = () => {
    setAppliedFilters(draftFilters);
    setAppliedPage(page);
    setAppliedPageSize(pageSize);
    setAppliedSortBy(sortBy);
    setAppliedSortDirection(sortDirection);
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
      sorter: true,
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
      sorter: true,
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: "專長領域",
      dataIndex: "specialty",
      key: "specialty",
      sorter: true,
      render: (text: string) => text || "一般眼科",
    },
    {
      title: "每週夜診上限",
      dataIndex: "maxNightShifts",
      key: "maxNightShifts",
      sorter: true,
      render: (num: number) => `${num} 班`,
    },
    {
      title: "狀態",
      dataIndex: "isActive",
      key: "isActive",
      sorter: true,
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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          👥 醫師名冊維護
        </Title>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          onClick={openCreateDoctorModal}
        >
          新增醫師
        </Button>
      </div>

      <Card
        size="small"
        style={{ background: "#fafafa" }}
        styles={{ body: { padding: "16px" } }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            查詢條件
          </Title>
        </div>
        <Form
          form={filterForm}
          layout="inline"
          onValuesChange={(_, allValues) => {
            setDraftFilters({
              name: allValues.name || "",
              title: allValues.title || "",
              specialty: allValues.specialty || "",
              isActive: allValues.isActive,
            });
            setPage(1);
          }}
          style={{ gap: "16px", alignItems: "end" }}
        >
          <Form.Item
            name="name"
            label="姓名"
            style={{ minWidth: 220, margin: 0 }}
          >
            <Input
              prefix={<SearchOutlined />}
              placeholder="依姓名搜尋"
              allowClear
              style={{ width: 220 }}
            />
          </Form.Item>

          <Form.Item
            name="title"
            label="職稱"
            style={{ minWidth: 220, margin: 0 }}
          >
            <Input
              prefix={<SearchOutlined />}
              placeholder="依職稱搜尋"
              allowClear
              style={{ width: 220 }}
            />
          </Form.Item>

          <Form.Item
            name="specialty"
            label="專長"
            style={{ minWidth: 220, margin: 0 }}
          >
            <Input
              prefix={<SearchOutlined />}
              placeholder="依專長搜尋"
              allowClear
              style={{ width: 220 }}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label="狀態"
            style={{ minWidth: 180, margin: 0 }}
          >
            <Select
              allowClear
              placeholder="全部狀態"
              options={[
                { label: "在職", value: true },
                { label: "離職", value: false },
              ]}
              style={{ width: 180 }}
            />
          </Form.Item>
          <Button
            type="primary"
            icon={<SearchOutlined />}
            onClick={handleSearch}
          >
            查詢
          </Button>
          <Button
            icon={<ClearOutlined />}
            onClick={handleResetFilters}
          >
            重置
          </Button>
        </Form>
      </Card>

      <Card size="small">
        <Table
          dataSource={doctorsQuery.data?.items ?? []}
          columns={doctorColumns}
          rowKey="id"
          loading={doctorsQuery.isLoading}
          pagination={{
            current: appliedPage,
            pageSize: appliedPageSize,
            total: doctorsQuery.data?.totalCount ?? 0,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            onChange: (nextPage, nextPageSize) => {
              setPage(nextPage);
              if (nextPageSize) {
                setPageSize(nextPageSize);
              }
            },
          }}
          onChange={(_pagination, _filters, sorter) => {
            if (Array.isArray(sorter)) {
              setSortBy(undefined);
              setSortDirection(undefined);
              return;
            }

            const nextSortBy = sorter.field ? String(sorter.field) : undefined;
            const nextSortDirection =
              sorter.order === "ascend"
                ? "asc"
                : sorter.order === "descend"
                  ? "desc"
                  : undefined;

            setSortBy(nextSortBy);
            setSortDirection(nextSortDirection);
            setPage(1);
          }}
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
