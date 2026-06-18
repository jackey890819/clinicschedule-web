import React from "react";
import { Button, Card, Col, Dropdown, Row, Space, Tag, Typography } from "antd";
import { DeleteOutlined, EditOutlined, MoreOutlined, PlusOutlined } from "@ant-design/icons";
import type { ScheduleDto } from "../../../types/schedule";
import type { TimeSlotDto } from "../../../types/timeSlot";

const { Text } = Typography;

const DAYS_OF_WEEK = [
  { key: "Monday", label: "週一", value: 1 },
  { key: "Tuesday", label: "週二", value: 2 },
  { key: "Wednesday", label: "週三", value: 3 },
  { key: "Thursday", label: "週四", value: 4 },
  { key: "Friday", label: "週五", value: 5 },
  { key: "Saturday", label: "週六 (上午診)", value: 6 },
];

const PERIODS = [
  { key: "Morning", label: "上午診 (09:00 - 12:00)" },
  { key: "Afternoon", label: "下午診 (14:00 - 17:00)" },
  { key: "Evening", label: "夜間診 (18:30 - 21:00)" },
];

interface ScheduleCanvasBoardProps {
  schedules: ScheduleDto[];
  timeSlots: TimeSlotDto[];
  startDate: string;
  onEditSchedule: (schedule: ScheduleDto) => void;
  onCancelSchedule: (id: string) => void;
  onOpenAddModal: (slot: TimeSlotDto, dateStr: string) => void;
}

const getTargetDateStr = (startOfWeekStr: string, dayValue: number): string => {
  const date = new Date(startOfWeekStr);
  date.setDate(date.getDate() + (dayValue - 1));

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const ScheduleCanvasBoard: React.FC<ScheduleCanvasBoardProps> = ({
  schedules,
  timeSlots,
  startDate,
  onEditSchedule,
  onCancelSchedule,
  onOpenAddModal,
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {PERIODS.map((period) => (
        <Card
          key={period.key}
          title={<span style={{ fontWeight: "bold", color: "#1677ff" }}>{period.label}</span>}
          size="small"
          styles={{ body: { padding: 16 } }}
        >
          <Row style={{ margin: "-8px" }}>
            {DAYS_OF_WEEK.map((day) => {
              if (day.key === "Saturday" && period.key !== "Morning") {
                return (
                  <Col key={day.key} xs={24} sm={12} md={8} lg={4} style={{ padding: 8 }}>
                    <div
                      style={{
                        background: "#fafafa",
                        height: "100%",
                        minHeight: 120,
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

              const currentParamsDate = getTargetDateStr(startDate, day.value);
              const matchingSlots = timeSlots.filter(
                (ts) => ts.dayOfWeek === day.value && ts.period === period.key,
              );

              return (
                <Col key={day.key} xs={24} sm={12} md={8} lg={4} style={{ padding: 8 }}>
                  <div
                    style={{
                      background: "#f8fafc",
                      padding: 8,
                      borderRadius: 6,
                      minHeight: 120,
                      border: "1px solid #e2e8f0",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: "bold",
                        marginBottom: 8,
                        color: "#64748b",
                        borderBottom: "1px solid #e2e8f0",
                        paddingBottom: 4,
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <span>{day.label}</span>
                      <span style={{ fontWeight: "normal", fontSize: 11 }}>
                        {currentParamsDate.substring(5)}
                      </span>
                    </div>

                    <Space direction="vertical" style={{ width: "100%", flex: 1 }} size={6}>
                      {matchingSlots.map((slot) => {
                        const sch = schedules.find(
                          (item) => item.slotId === slot.id && item.scheduleDate === currentParamsDate,
                        );

                        if (sch) {
                          const actionMenu = {
                            items: [
                              {
                                key: "edit",
                                label: "變更負責醫師",
                                icon: <EditOutlined />,
                                onClick: () => onEditSchedule(sch),
                              },
                              {
                                key: "delete",
                                label: "取消此班門診",
                                icon: <DeleteOutlined />,
                                danger: true,
                                onClick: () => onCancelSchedule(sch.id),
                              },
                            ],
                          };

                          return (
                            <Dropdown key={sch.id} menu={actionMenu} trigger={["click"]}>
                              <div
                                style={{
                                  background: "#fff",
                                  border: sch.isDraft ? "1px dashed #b4bfcd" : "1px solid #91caff",
                                  padding: "8px",
                                  borderRadius: 4,
                                  cursor: "pointer",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                  }}
                                >
                                  <Text strong style={{ fontSize: 13 }}>
                                    {sch.doctorName}
                                  </Text>
                                  <Tag color="blue" style={{ fontSize: 10, margin: 0, padding: "0 4px" }}>
                                    {slot.roomType.replace("Clinic_", "診間")}
                                  </Tag>
                                </div>
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginTop: 4,
                                  }}
                                >
                                  <Text type="secondary" style={{ fontSize: 11 }}>
                                    {sch.doctorTitle}
                                  </Text>
                                  <MoreOutlined style={{ color: "#bfbfbf" }} />
                                </div>
                              </div>
                            </Dropdown>
                          );
                        }

                        return (
                          <Button
                            key={slot.id}
                            type="dashed"
                            block
                            size="small"
                            icon={<PlusOutlined />}
                            style={{ fontSize: 11, color: "#8c8c8c", height: 48, borderRadius: 4 }}
                            onClick={() => onOpenAddModal(slot, currentParamsDate)}
                          >
                            補班 {slot.roomType.replace("Clinic_", "診間")}
                          </Button>
                        );
                      })}
                    </Space>
                  </div>
                </Col>
              );
            })}
          </Row>
        </Card>
      ))}
    </div>
  );
};

export default ScheduleCanvasBoard;
