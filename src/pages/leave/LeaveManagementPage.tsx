import React, { useState } from "react";
import { useLoaderData, useNavigate } from "react-router";
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Modal,
  Popconfirm,
  Radio,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  App,
} from "antd";
import { CalendarOutlined, DeleteOutlined } from "@ant-design/icons";
import type { Dayjs } from "dayjs";
import { doctorLeaveApi } from "../../api/doctorLeaveApi";
import type { LeavePageData } from "../../routes/loaders";
import type { DoctorLeaveDto } from "../../types/leave";

const { Title } = Typography;

const LeaveManagementPage: React.FC = () => {
  const { doctors, leaves } = useLoaderData<LeavePageData>();
  const navigate = useNavigate();
  const { message } = App.useApp();

  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [leaveForm] = Form.useForm();

  const handleLeaveSubmit = async (values: {
    doctorId: string;
    leaveDate: Dayjs;
    period: "Morning" | "Afternoon" | "Evening";
    reason?: string;
  }) => {
    const leaveDateStr = (values.leaveDate as Dayjs).format("YYYY-MM-DD");

    await doctorLeaveApi.createLeave({
      doctorId: values.doctorId,
      leaveDate: leaveDateStr,
      period: values.period,
      reason: values.reason || null,
    });

    message.success("醫師請假登錄成功！");
    setIsLeaveModalOpen(false);
    leaveForm.resetFields();
    navigate("/leave");
  };

  const handleCancelLeave = async (id: string) => {
    await doctorLeaveApi.cancelLeave(id);
    message.success("請假紀錄已成功撤銷");
    navigate("/leave");
  };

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
      render: (text: string) => text || "未填寫",
    },
    {
      title: "操作",
      key: "action",
      render: (_: unknown, record: DoctorLeaveDto) => (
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
          🏖️ 醫師請假登錄
        </Title>
        <Button
          type="primary"
          danger
          icon={<CalendarOutlined />}
          size="large"
          onClick={() => setIsLeaveModalOpen(true)}
        >
          登錄請假
        </Button>
      </div>

      <Card size="small">
        <Table
          dataSource={leaves}
          columns={leaveColumns}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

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

export default LeaveManagementPage;
