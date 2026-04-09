import { http } from "../utils/http";

export const getStudentAPI = () => {
  return http({
    method: "GET",
    url: "/students?order=id.desc",
  });
};

export const addStudentAPI = (data) => {
  return http({
    method: "POST",
    url: "/students",
    data,
  });
};

// 获取单个学生详情（包含三个数组字段）
export const getStudentDetailAPI = (id) => {
  return http({
    method: "GET",
    url: `/students?id=eq.${id}`, // 返回数组，需要取第一项
  }).then((res) => res[0]); // 假设接口返回数组，取第一个对象
};

// 更新学生信息
export const updateStudentAPI = (id, data) => {
  return http({
    method: "PATCH",
    url: `/students?id=eq.${id}`,
    data,
  });
};

// 获取学生参加的会议记录
export const getStudentMeetingsAPI = async (studentId) => {
  // 1. 获取该学生关联的会议ID
  const attendees = await http({
    method: "GET",
    url: `/meeting_attendees?select=meeting_id&student_id=eq.${studentId}`,
  });
  const meetingIds = attendees.map((item) => item.meeting_id);
  if (meetingIds.length === 0) return [];

  // 2. 根据会议ID获取会议详情
  const idsStr = meetingIds.join(",");
  const meetings = await http({
    method: "GET",
    url: `/meeting_records?id=in.(${idsStr})&order=meeting_time.desc`,
  });
  return meetings;
};

// 删除学生
export const deleteStudentAPI = (id) => {
  return http({
    method: "DELETE",
    url: `/students?id=eq.${id}`,
  });
};

// 创建学生记录（注册时调用）
export const createStudentRecord = (userId, studentId) => {
  return http({
    method: "POST",
    url: "/students",
    header: {
      Prefer: "return=representation",
    },
    data: {
      user_id: userId,
      student_id: studentId,
      name: "", // 姓名初始为空
      class_name: "", // 班级初始为空
    },
  });
};

export const getStudentByUserId = (userId) => {
  return http({
    method: "GET",
    url: `/students?user_id=eq.${userId}&limit=1`,
  }).then((res) => res[0]); // 返回第一条记录
};

// 获取所有教师列表
export const getTeacherList = () => {
  return http({
    method: "GET",
    url: "/profiles?role=eq.teacher&select=id,name,real_name,email",
  });
};

// 获取学生当前导师信息
export const getMyAdvisor = (studentId) => {
  return http({
    method: "GET",
    url: `/students?id=eq.${studentId}&select=advisor_id`,
  }).then((res) => res[0]?.advisor_id);
};

// 更新学生的导师
export const updateAdvisor = (studentId, advisorId) => {
  return http({
    method: "PATCH",
    url: `/students?id=eq.${studentId}`,
    data: { advisor_id: advisorId },
  });
};

export const getTeacherById = (id) => {
  return http({
    method: "GET",
    url: `/profiles?id=eq.${id}&select=id,name,real_name,phone,email`,
  }).then((res) => res[0]);
};
