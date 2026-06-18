import React from "react";
import { Button, DatePicker, Space, Typography } from "antd";
import { CalendarOutlined, ThunderboltOutlined } from "@ant-design/icons";
import type { Dayjs } from "dayjs";

const { Title, Text } = Typography;

interface ScheduleToolbarProps {
  startDate: string;
  selectedWeek: Dayjs;
  onWeekChange: (value: Dayjs) => void;
  onQuery: () => void;
  onGenerate: () => void;
  hasSchedules: boolean;
}

const ScheduleToolbar: React.FC<ScheduleToolbarProps> = ({
  startDate,
  selectedWeek,
  onWeekChange,
  onQuery,
  onGenerate,
  hasSchedules,
}) => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      <Title level={3} style={{ margin: 0 }}>
        <CalendarOutlined /> 門診排班看板{" "}
        <Text type="secondary" style={{ fontSize: 16 }}>
          ({startDate} 當週)
        </Text>
      </Title>

      <Space>
        <DatePicker
          picker="week"
          format="YYYY-MM-DD"
          value={selectedWeek}
          onChange={(value) => value && onWeekChange(value.isoWeekday(1))}
          placeholder="選擇週一日期"
          disabledDate={(current) => current?.isoWeekday() !== 1}
          allowClear={false}
        />
        <Button type="primary" onClick={onQuery}>
          查詢排班
        </Button>
        <Button
          type="primary"
          icon={<ThunderboltOutlined />}
          size="large"
          disabled={hasSchedules}
          onClick={onGenerate}
        >
          一鍵自動排班
        </Button>
      </Space>
    </div>
  );
};

export default ScheduleToolbar;
