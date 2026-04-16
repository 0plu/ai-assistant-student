import { http } from "../utils/http";

// 学生签到
// services/attendance.js
// 学生签到（改为 PATCH）
// 学生签到（改为 PATCH）
// 学生签到（先查后改）
export const studentCheckin = async (meetingId, studentId) => {
  // 1. 查询考勤记录是否存在，同时获取签到状态
  const records = await http({
    method: "GET",
    url: `/attendance_records?meeting_id=eq.${meetingId}&student_id=eq.${studentId}&select=id,status`,
  });

  if (!records || records.length === 0) {
    const error = new Error("你不在该会议中");
    error.statusCode = 404;
    throw error;
  }

  // 2. 如果已经签到过，直接提示
  if (records[0].status === "present") {
    const error = new Error("你已经签到过了");
    error.statusCode = 409;
    throw error;
  }

  // 3. 更新签到状态
  return http({
    method: "PATCH",
    url: `/attendance_records?meeting_id=eq.${meetingId}&student_id=eq.${studentId}`,
    data: {
      status: "present",
      checkin_time: new Date().toISOString(),
    },
  });
};
// 初始化考勤记录（创建会议时调用）
export const initAttendanceForMeeting = (meetingId, studentIds) => {
  const records = studentIds.map((studentId) => ({
    meeting_id: meetingId,
    student_id: studentId,
    status: "absent",
  }));
  return http({
    method: "POST",
    url: "/attendance_records",
    data: records,
  });
};

export const getAttendanceByMeetingAndStudent = (meetingId, studentId) => {
  return http({
    method: "GET",
    url: `/attendance_records?meeting_id=eq.${meetingId}&student_id=eq.${studentId}&select=status,checkin_time`,
  }).then((res) => res[0]);
};
