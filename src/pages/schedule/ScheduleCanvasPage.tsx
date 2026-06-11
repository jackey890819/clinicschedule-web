import React from "react";
import { useLoaderData, useSearchParams } from "react-router";
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Space,
  Typography,
  Empty,
  App,
} from "antd";
import {
  CalendarOutlined,
  ThunderboltOutlined,
//   DeleteOutlined,
//   EditOutlined,
} from "@ant-design/icons";
import type { ScheduleLoaderData } from "../../routes/loaders";
import type { ScheduleDto } from "../../types/schedule";
import { scheduleApi } from "../../api/scheduleApi";

const { Title, Text } = Typography;

// 定義一週的中文名稱與 DayOfWeek 對照
const DAYS_OF_WEEK = [
  { key: "Monday", label: "週一" },
  { key: "Tuesday", label: "週二" },
  { key: "Wednesday", label: "週三" },
  { key: "Thursday", label: "週四" },
  { key: "Friday", label: "週五" },
  { key: "Saturday", label: "週六 (上午診)" },
];

// 定義時段
const PERIODS = [
  { key: "Morning", label: "上午診 (09:00 - 12:00)" },
  { key: "Afternoon", label: "下午診 (14:00 - 17:00)" },
  { key: "Evening", label: "夜間診 (18:30 - 21:00)" },
];

const ScheduleCanvasPage: React.FC = () => {
  // 1. 取得透過 Loader 提早準備好的強型態資料
  const { schedules, startDate } = useLoaderData<ScheduleLoaderData>();
  const [, setSearchParams] = useSearchParams();
  const { message } = App.useApp(); // antd 訊息提示

  // 輔助函數：根據「星期」與「時段」過濾出當天的班表紀錄
  const getSchedulesBySlot = (
    dayName: string,
    periodName: string,
  ): ScheduleDto[] => {
    return schedules.filter((s) => {
      // 根據排班日期判斷是星期幾
      const date = new Date(s.scheduleDate);
      const dayOfWeekStr = date.toLocaleDateString("en-US", {
        weekday: "long",
      });
      return dayOfWeekStr === dayName && s.period === periodName;
    });
  };

  // 2. 處理一鍵自動排班點擊事件
  const handleGenerateClick = async () => {
    try {
      await scheduleApi.generateWeeklySchedule({ startOfWeek: startDate });
      message.success("✨ 演算法排班成功！正在更新畫布...");

      // 觸發路由重新加載資料 (洗網址參數讓 loader 重跑)
      setSearchParams({ startDate, endDate: "2026-06-21" });
    } catch (error) {
        console.error(error)
      // 錯誤已由 Axios 全域攔截，這裡不做額外處理
    }
  };

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      {/* 頂部操作工具列 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0 }}>
            <CalendarOutlined /> 門診排班看板{" "}
            <Text type="secondary" style={{ fontSize: 16 }}>
              ({startDate} 當週)
            </Text>
          </Title>
        </div>
        <Space>
          <Button
            type="primary"
            icon={<ThunderboltOutlined />}
            size="large"
            disabled={schedules.length > 0} // ⚡ 防呆：如果有資料就鎖定，防止誤觸覆蓋
            onClick={handleGenerateClick}
          >
            一鍵自動排班
          </Button>
        </Space>
      </div>

      {schedules.length === 0 ? (
        // 狀態 A：空空如也，顯示防呆提示
        <Card style={{ padding: "60px 0", textAlign: "center" }}>
          <Empty
            description="當週尚無任何排班草稿資料，請點擊右上方「一鍵自動排班」讓天網引擎運作。"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </Card>
      ) : (
        // 狀態 B：有資料，渲染美麗的排班大矩陣
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {PERIODS.map((period) => (
            <Card
              key={period.key}
              title={
                <span style={{ fontWeight: "bold", color: "#1677ff" }}>
                  {period.label}
                </span>
              }
              size="small"
              styles={{ body: { padding: 16 } }}
            >
              <Row gutter={[16, 16]} style={{ margin: "-8px" }}>
                {DAYS_OF_WEEK.map((day) => {
                  // 週六晚上和下午不排班防呆
                  if (day.key === "Saturday" && period.key !== "Morning") {
                    return (
                      <Col
                        key={day.key}
                        xs={24}
                        sm={12}
                        md={8}
                        lg={4}
                        style={{ padding: 8 }}
                      >
                        <div
                          style={{
                            background: "#fafafa",
                            height: "100%",
                            minHeight: 90,
                            borderRadius: 6,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            border: "1px dashed #f0f0f0",
                          }}
                        >
                          <Text type="secondary" disabled>
                            休診
                          </Text>
                        </div>
                      </Col>
                    );
                  }

                  const slotSchedules = getSchedulesBySlot(day.key, period.key);

                  return (
                    <Col
                      key={day.key}
                      xs={24}
                      sm={12}
                      md={8}
                      lg={4}
                      style={{ padding: 8 }}
                    >
                      <div
                        style={{
                          background: "#f8fafc",
                          padding: 8,
                          borderRadius: 6,
                          minHeight: 90,
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: "bold",
                            marginBottom: 6,
                            color: "#64748b",
                            borderBottom: "1px solid #e2e8f0",
                            paddingBottom: 4,
                          }}
                        >
                          {day.label}
                        </div>

                        <Space
                          direction="vertical"
                          style={{ width: "100%" }}
                          size={4}
                        >
                          {slotSchedules.map((sch) => (
                            <div
                              key={sch.id}
                              className="schedule-card-hover"
                              style={{
                                background: "#fff",
                                border: sch.isDraft
                                  ? "1px dashed #b4bfcd"
                                  : "1px solid #91caff",
                                padding: "6px 8px",
                                borderRadius: 4,
                                display: "flex",
                                flexDirection: "column",
                                gap: 2,
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}
                              >
                                <Text strong style={{ fontSize: 14 }}>
                                  {sch.doctorName}
                                </Text>
                                <Tag
                                  color="blue"
                                  style={{
                                    fontSize: 10,
                                    margin: 0,
                                    padding: "0 4px",
                                  }}
                                >
                                  {sch.roomType.replace("Clinic_", "診間")}
                                </Tag>
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  marginTop: 2,
                                }}
                              >
                                <Text type="secondary" style={{ fontSize: 11 }}>
                                  {sch.doctorTitle}
                                </Text>
                                {sch.isDraft && (
                                  <Tag
                                    color="default"
                                    style={{
                                      fontSize: 9,
                                      scale: "0.9",
                                      transformOrigin: "right",
                                      margin: 0,
                                    }}
                                  >
                                    草稿
                                  </Tag>
                                )}
                              </div>
                            </div>
                          ))}

                          {slotSchedules.length === 0 && (
                            <Text
                              type="secondary"
                              disabled
                              style={{
                                fontSize: 12,
                                display: "block",
                                textAlign: "center",
                                marginTop: 12,
                              }}
                            >
                              未排班
                            </Text>
                          )}
                        </Space>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </Card>
          ))}
        </div>
      )}
    </Space>
  );
};

export default ScheduleCanvasPage;
