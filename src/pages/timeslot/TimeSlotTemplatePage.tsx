import React, { useState, useMemo } from "react";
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
  SearchOutlined,
  ClearOutlined,
} from "@ant-design/icons";
import type { CreateTimeSlotRequest, TimeSlotDto } from "../../types/timeSlot";
import { timeSlotApi } from "../../api/timeSlotApi";

const { Title, Text } = Typography;

const WEEKDAYS = [
  { value: 1, label: "週一" },
  { value: 2, label: "週二" },
  { value: 3, label: "週三" },
  { value: 4, label: "週四" },
  { value: 5, label: "週五" },
  { value: 6, label: "週六" },
  { value: 0, label: "週日" },
];

const PERIOD_OPTIONS = [
  { value: "Morning", label: "上午診" },
  { value: "Afternoon", label: "下午診" },
  { value: "Evening", label: "夜間診" },
];

const WEEKDAY_LABELS = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

const TimeSlotTemplatePage: React.FC = () => {
  const timeSlots = useLoaderData<TimeSlotDto[]>();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();

  // 狀態管理
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimeSlotDto | null>(null);

  // 💡 調整篩選條件狀態：將星期與時段改為陣列（Array）以支援複選
  const [searchFilters, setSearchFilters] = useState({
    dayOfWeeks: [] as number[], // 複選星期
    periods: [] as string[], // 複選時段
    roomType: "",
  });

  // 聯動篩選大腦
  const filteredAndSortedSlots = useMemo(() => {
    const result = timeSlots.filter((item) => {
      // 💡 星期複選篩選：如果陣列不為空，檢查是否包含該星期
      const dayOfWeek = Number(item.dayOfWeek);
      if (
        searchFilters.dayOfWeeks.length > 0 &&
        !searchFilters.dayOfWeeks.includes(dayOfWeek)
      ) {
        return false;
      }
      // 💡 時段複選篩選：如果陣列不為空，檢查是否包含該時段
      if (
        searchFilters.periods.length > 0 &&
        !searchFilters.periods.includes(item.period)
      ) {
        return false;
      }
      // 診間關鍵字篩選
      if (
        searchFilters.roomType &&
        !item.roomType
          .toLowerCase()
          .includes(searchFilters.roomType.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      const dayA = Number(a.dayOfWeek) === 0 ? 7 : Number(a.dayOfWeek);
      const dayB = Number(b.dayOfWeek) === 0 ? 7 : Number(b.dayOfWeek);
      if (dayA !== dayB) {
        return dayA - dayB;
      }
      const periodWeight = { Morning: 1, Afternoon: 2, Evening: 3 };
      return periodWeight[a.period] - periodWeight[b.period];
    });
  }, [timeSlots, searchFilters]);

  const handleResetFilters = () => {
    filterForm.resetFields();
    setSearchFilters({
      dayOfWeeks: [],
      periods: [],
      roomType: "",
    });
    message.info("篩選條件已重置");
  };

  const handleFormSubmit = async (values: CreateTimeSlotRequest) => {
    try {
      if (editingSlot) {
        await timeSlotApi.updateTimeSlot(editingSlot.id, values);
        message.success("更新成功！");
      } else {
        await timeSlotApi.createTimeSlot(values);
        message.success("建立成功！");
      }
      setIsModalOpen(false);
      navigate("/timeslots");
    } catch (error) {
      console.error(error);
      message.error("操作失敗，請稍後再試。");
    }
  };

  const columns = [
    {
      title: "星期",
      dataIndex: "dayOfWeek",
      key: "dayOfWeek",
      // 💡 星期排序：遵循台灣習慣，將週日(0)視為 7，確保排序為 週一 -> 週六 -> 週日
      sorter: (a: TimeSlotDto, b: TimeSlotDto) => {
        const dayA = Number(a.dayOfWeek) === 0 ? 7 : Number(a.dayOfWeek);
        const dayB = Number(b.dayOfWeek) === 0 ? 7 : Number(b.dayOfWeek);
        return dayA - dayB;
      },
      render: (day: number) => <strong>{WEEKDAY_LABELS[day]}</strong>,
    },
    {
      title: "時段",
      dataIndex: "period",
      key: "period",
      // 💡 時段排序：依照醫療常規權重，確保排序必為 上午診 -> 下午診 -> 夜間診
      sorter: (a: TimeSlotDto, b: TimeSlotDto) => {
        const periodWeight: Record<string, number> = {
          Morning: 1,
          Afternoon: 2,
          Evening: 3,
        };
        return (periodWeight[a.period] || 0) - (periodWeight[b.period] || 0);
      },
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
      // 💡 字串排序：利用 localeCompare 進行標準英數字串模糊排序 (如 Clinic_01 -> Clinic_02 -> OR_01)
      sorter: (a: TimeSlotDto, b: TimeSlotDto) =>
        a.roomType.localeCompare(b.roomType),
      render: (room: string) => <Text code>{room}</Text>,
    },
    {
      title: "配置人數",
      dataIndex: "maxDoctors",
      key: "maxDoctors",
      // 💡 數字排序：純數字直接相減即可
      sorter: (a: TimeSlotDto, b: TimeSlotDto) =>
        Number(a.maxDoctors) - Number(b.maxDoctors),
      render: (num: number) => `${num} 名`,
    },
    {
      title: "操作",
      key: "action",
      render: (_: unknown, record: TimeSlotDto) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingSlot(record);
              form.setFieldsValue(record);
              setIsModalOpen(true);
            }}
          >
            編輯
          </Button>
          <Popconfirm
            title="確定刪除？"
            onConfirm={() => {
              timeSlotApi.deleteTimeSlot(record.id).then(() => {
                message.success("已刪除");
                navigate("/timeslots");
              });
            }}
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
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          size="large"
          onClick={() => {
            setEditingSlot(null);
            form.resetFields();
            setIsModalOpen(true);
          }}
        >
          新增時段範本
        </Button>
      </div>

      {/* 💡 複選篩選面板 */}
      <Card
        size="small"
        style={{ background: "#fafafa" }}
        styles={{ body: { padding: "16px" } }}
      >
        <Form
          form={filterForm}
          layout="inline"
          onValuesChange={(_, allValues) => {
            setSearchFilters({
              dayOfWeeks: allValues.dayOfWeeks || [],
              periods: allValues.periods || [],
              roomType: allValues.roomType || "",
            });
          }}
          style={{ gap: "16px" }}
        >
          {/* 複選星期 */}
          <Form.Item
            name="dayOfWeeks"
            label="星期 (可複選)"
            style={{ minWidth: 250, margin: 0 }}
          >
            <Select
              mode="multiple"
              placeholder="全部星期"
              allowClear
              options={WEEKDAYS}
              maxTagCount="responsive"
              style={{
                width: 240,
              }}
            />
          </Form.Item>

          {/* 複選時段 */}
          <Form.Item
            name="periods"
            label="時段 (可複選)"
            style={{ minWidth: 250, margin: 0 }}
          >
            <Select
              mode="multiple"
              placeholder="全部時段"
              allowClear
              options={PERIOD_OPTIONS}
              maxTagCount="responsive"
              style={{ width: 240 }}
            />
          </Form.Item>

          {/* 關鍵字查詢 */}
          <Form.Item
            name="roomType"
            label="位置搜尋"
            style={{ minWidth: 200, margin: 0 }}
          >
            <Input
              prefix={<SearchOutlined />}
              placeholder="輸入診間代碼"
              allowClear
              style={{ width: 240 }}
            />
          </Form.Item>

          <Button
            icon={<ClearOutlined />}
            onClick={handleResetFilters}
            style={{ marginLeft: "auto" }}
          >
            重置
          </Button>
        </Form>
      </Card>

      <Card size="small">
        <Table
          dataSource={filteredAndSortedSlots}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingSlot ? "修改範本" : "新增範本"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
          <Form.Item name="dayOfWeek" label="星期" rules={[{ required: true }]}>
            <Select options={WEEKDAYS} />
          </Form.Item>
          <Form.Item name="period" label="時段" rules={[{ required: true }]}>
            <Select options={PERIOD_OPTIONS} />
          </Form.Item>
          <Form.Item
            name="roomType"
            label="診間代碼"
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="maxDoctors"
            label="配置人數"
            rules={[{ required: true }]}
          >
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
};

export default TimeSlotTemplatePage;
