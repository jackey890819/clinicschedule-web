import React from "react";
import { useLoaderData } from "react-router";
import { Table, Card, Tag, Typography, Space } from "antd";
import type { TimeSlotDto } from "../../types/timeSlot";

const { Title, Text } = Typography;

const WEEKDAYS = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

const TimeSlotTemplatePage: React.FC = () => {
  const timeSlots = useLoaderData<TimeSlotDto[]>();

  // 排序：先比星期，再比時段 (Morning -> Afternoon -> Evening)
  const sortedSlots = [...timeSlots].sort((a, b) => {
    if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
    const periodWeight = { Morning: 1, Afternoon: 2, Evening: 3 };
    return periodWeight[a.period] - periodWeight[b.period];
  });

  const columns = [
    {
      title: "星期",
      dataIndex: "dayOfWeek",
      key: "dayOfWeek",
      render: (day: number) => <strong>{WEEKDAYS[day]}</strong>,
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
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <div>
        <Title level={3} style={{ margin: 0 }}>
          ⚙️ 常態診表範本設定
        </Title>
        <Text type="secondary">
          此處定義每週循環的常態門診基礎骨架（目前共 {timeSlots.length}{" "}
          個常態時段）
        </Text>
      </div>

      <Card size="small">
        <Table
          dataSource={sortedSlots}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </Space>
  );
};

export default TimeSlotTemplatePage;
