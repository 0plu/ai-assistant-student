import { http } from "../utils/http";

export const getMeetingAPI = () => {
  return http({
    method: "GET",
    url: `/meeting_records`,
  });
};

export const addMeetingAPI = (data, shouldReturnData = true) => {
  // 构建请求配置
  const config = {
    method: "POST",
    url: "/meeting_records?select=id", // 保留 select=*，双重保障
    data: data,
    header: {}, // 重点1：用 header（单数），初始化空对象
  };

  // 如果想返回数据，添加 Prefer 请求头（写到 header 里）
  if (shouldReturnData) {
    // 重点2：给 header 赋值，不是 headers
    config.header["Prefer"] = "return=representation";
  }
  return http(config);
};

// 批量添加参会学生
export const addMeetingAttendeesAPI = (attendees) => {
  return http({
    method: "POST",
    url: "/meeting_attendees", // 可选：如果需要参会记录的返回值也加这个
    data: attendees,
    header: {}, // 统一规范，用 header 单数
  });
};

// services/meeting.js
export const getMeetingsWithFilter = async (filter, limit, offset) => {
  let url = `/meeting_records?order=created_at.desc&limit=${limit}&offset=${offset}`;

  const now = new Date(); // 当前本地时间

  if (filter === "month") {
    // 本月起始：当月1日 00:00:00（本地时间）
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    start.setHours(0, 0, 0, 0);
    // 本月结束：下个月1日 00:00:00（本地时间）减1毫秒
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    end.setHours(0, 0, 0, -1); // 设置为前一天的 23:59:59.999

    // 转换为 UTC ISO 字符串（Supabase 查询时需用 UTC 时间）
    url += `&meeting_time=gte.${start.toISOString()}&meeting_time=lte.${end.toISOString()}`;
  } else if (filter === "week") {
    // 本周起始：周一 00:00:00（本地时间）
    const dayOfWeek = now.getDay(); // 0 = 周日, 1 = 周一, ..., 6 = 周六
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // 周日特殊处理
    const start = new Date(now);
    start.setDate(now.getDate() - diffToMonday);
    start.setHours(0, 0, 0, 0);

    // 本周结束：周日 23:59:59.999（本地时间）
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    url += `&meeting_time=gte.${start.toISOString()}&meeting_time=lte.${end.toISOString()}`;
  }
  // 全部不需要添加时间条件

  const res = await http(
    {
      method: "GET",
      url: url,
      header: {
        Prefer: "count=exact", // 确保返回总数
      },
    },
    true,
  );

  // 解析总数
  let total = 0;
  const contentRange =
    res.header["Content-Range"] || res.header["content-range"];
  if (contentRange) {
    const match = contentRange.match(/\/(\d+)$/);
    if (match) total = parseInt(match[1]);
  }
  return { data: res.data, total };
};

// 获取本月会议总数
export const getMonthMeetingCount = async () => {
  const now = new Date();
  // 本月起始：当月1日 00:00:00（本地时间）
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  start.setHours(0, 0, 0, 0);
  // 本月结束：下个月1日 00:00:00（本地时间）减1毫秒
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  end.setHours(0, 0, 0, -1);

  const url = `/meeting_records?select=id&meeting_time=gte.${start.toISOString()}&meeting_time=lte.${end.toISOString()}`;

  const res = await http(
    {
      method: "GET",
      url: url,
      header: { Prefer: "count=exact" },
    },
    true,
  );

  const contentRange =
    res.header["Content-Range"] || res.header["content-range"];
  if (contentRange) {
    const match = contentRange.match(/\/(\d+)$/);
    return match ? parseInt(match[1]) : 0;
  }
  return 0;
};

// 获取本月参会总人次
export const getMonthAttendeeCount = async () => {
  const now = new Date();
  // 本月起始
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  start.setHours(0, 0, 0, 0);
  // 本月结束
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  end.setHours(0, 0, 0, -1);

  // 先获取本月所有会议ID
  const meetingUrl = `/meeting_records?select=id&meeting_time=gte.${start.toISOString()}&meeting_time=lte.${end.toISOString()}`;
  const meetingRes = await http(
    {
      method: "GET",
      url: meetingUrl,
      header: { Prefer: "count=exact" },
    },
    true,
  );

  const meetings = meetingRes.data;
  if (!meetings || meetings.length === 0) return 0;

  // 提取所有会议ID
  const meetingIds = meetings.map((m) => m.id);

  // 使用 in 查询统计这些会议的所有参会记录
  // 注意：Supabase 支持 meeting_id=in.(id1,id2,id3) 语法
  const idsStr = meetingIds.join(",");
  const attendeeUrl = `/meeting_attendees?select=id&meeting_id=in.(${idsStr})&limit=0`;

  const attendeeRes = await http(
    {
      method: "GET",
      url: attendeeUrl,
      header: { Prefer: "count=exact" },
    },
    true,
  );

  const contentRange =
    attendeeRes.header["Content-Range"] || attendeeRes.header["content-range"];
  if (contentRange) {
    const match = contentRange.match(/\/(\d+)$/);
    return match ? parseInt(match[1]) : 0;
  }
  return 0;
};

// 获取单个会议详情
export const getMeetingDetailAPI = (id) => {
  return http({
    method: "GET",
    url: `/meeting_records?id=eq.${id}`,
  }).then((res) => res[0]); // 返回数组，取第一条
};

// 获取会议参会学生列表（包含学生详细信息）
export const getMeetingAttendeesAPI = (meetingId) => {
  return http({
    method: "GET",
    url: `/meeting_attendees?select=*,student:students(*)&meeting_id=eq.${meetingId}`,
  }).then((res) => {
    // 过滤掉 student 为 null 的无效记录，并增加空值保护
    return res
      .filter((item) => item.student !== null) // 过滤无效关联
      .map((item) => ({
        id: item.student?.id || "", // 可选链操作符 + 默认值
        name: item.student?.name || "未知学生",
        student_id: item.student?.student_id || "无学号",
        is_focused: item.student?.is_focused || false,
        gpa: item.student?.gpa || 0,
      }));
  });
};

// 更新会议基本信息
export const updateMeetingAPI = (id, data) => {
  return http({
    method: "PATCH",
    url: `/meeting_records?id=eq.${id}`,
    data,
  });
};

// 删除会议的所有参会学生关联
export const deleteMeetingAttendeesAPI = (meetingId) => {
  return http({
    method: "DELETE",
    url: `/meeting_attendees?meeting_id=eq.${meetingId}`,
  });
};

export const deleteMeetingAPI = (id) => {
  return http({
    method: "DELETE",
    url: `/meeting_records?id=eq.${id}`,
  });
};
