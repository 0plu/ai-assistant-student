<template>
  <view class="page-container">
    <CustomNavBar title="我的会议" />
    <scroll-view
      scroll-y
      class="scroll-view"
      refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onPullDownRefresh"
    >
      <!-- 加载状态 -->
      <view v-if="loading" class="loading-state">加载中...</view>

      <!-- 会议列表 -->
      <view v-else-if="meetings.length > 0" class="meeting-list">
        <view
          v-for="meeting in meetings"
          :key="meeting.id"
          class="meeting-item"
          @click="goToMeetingDetail(meeting.id)"
        >
          <!-- 签到状态标签 -->
          <view class="attendance-tag" :class="meeting.attendanceStatus">
            {{
              meeting.attendanceStatus === "present" ? "✅ 已签到" : "⏳ 未签到"
            }}
          </view>

          <view class="meeting-date">
            {{ formatMeetingTime(meeting.meeting_time) }}
          </view>
          <view class="meeting-title">{{ meeting.title }}</view>
          <view class="meeting-details">地点：{{ meeting.location }}</view>
          <view class="meeting-details meeting-content"
            >内容：{{ meeting.content }}</view
          >
        </view>
      </view>

      <!-- 空状态 -->
      <view v-else class="empty-state">暂无会议记录</view>
    </scroll-view>
    <RefreshButton :refresh-fn="onPullDownRefresh" />
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import CustomNavBar from "@/components/CustomNavBar.vue";
import RefreshButton from "@/components/RefreshButton.vue";
import { getStudentByUserId, getStudentMeetingsAPI } from "@/services/student";
import { getAttendanceByMeetingAndStudent } from "@/services/attendance";

const meetings = ref([]);
const loading = ref(true);
const refreshing = ref(false);

// 加载会议数据
// silent = true 时：不显示 loading 遮罩，不弹出 Toast（用于下拉刷新静默加载）
const loadMeetings = async (silent = false) => {
  if (!silent) {
    loading.value = true; // 首次加载才显示全屏 loading
  }
  const userId = uni.getStorageSync("userId");
  if (!userId) {
    uni.reLaunch({ url: "/pages/login/login" });
    return;
  }
  try {
    const student = await getStudentByUserId(userId);
    if (student) {
      const meetingList = await getStudentMeetingsAPI(student.id);
      const meetingsWithAttendance = await Promise.all(
        meetingList.map(async (meeting) => {
          try {
            const attendance = await getAttendanceByMeetingAndStudent(
              meeting.id,
              student.id,
            );
            return {
              ...meeting,
              attendanceStatus: attendance?.status || "absent",
            };
          } catch (e) {
            console.error(`获取会议${meeting.id}签到状态失败`, e);
            return { ...meeting, attendanceStatus: "absent" };
          }
        }),
      );
      meetings.value = meetingsWithAttendance;
    } else {
      // silent 时不弹窗
      if (!silent) {
        uni.showToast({ title: "未找到学生信息", icon: "none" });
      }
    }
  } catch (error) {
    console.error("加载会议失败", error);
    if (!silent) {
      uni.showToast({ title: "加载失败", icon: "none" });
    }
  } finally {
    if (!silent) {
      loading.value = false;
    }
  }
};

onMounted(() => {
  loadMeetings(); // 首次加载，显示 loading 和提示
});

// 下拉刷新（静默加载）
const onPullDownRefresh = async () => {
  refreshing.value = true;
  try {
    await loadMeetings(true); // 传入 silent = true
  } catch (error) {
    console.error("下拉刷新失败", error);
    // 不再弹 Toast，只打印错误
  } finally {
    refreshing.value = false;
  }
};

// 格式化会议时间
const formatMeetingTime = (isoString) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:${minute}`;
};

// 跳转到会议详情
const goToMeetingDetail = (meetingId) => {
  uni.navigateTo({
    url: `/pages/meeting-details/meeting-details?id=${meetingId}`,
  });
};
</script>

<style lang="scss">
.page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: #f5f5f5;
}

.scroll-view {
  flex: 1;
  padding: 30rpx;
  ::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
    color: transparent;
  }
  scrollbar-width: none;
  -ms-overflow-style: none;

  // 自定义下拉刷新颜色（uni-app 内置属性）
  refresher-background: #f5f5f5;
  refresher-triggered-color: #1a73e8;
}

/* 会议列表样式（参考教师端） */
.meeting-list {
  margin-bottom: 30rpx;
}

.meeting-item {
  background-color: white;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  transition: background-color 0.2s;
  position: relative; // 新增：用于定位签到标签

  &:active {
    background-color: #f8f9fa;
  }

  // 签到状态标签样式
  .attendance-tag {
    position: absolute;
    top: 30rpx;
    right: 30rpx;
    padding: 8rpx 20rpx;
    border-radius: 40rpx;
    font-size: 24rpx;
    font-weight: 500;

    // 已签到样式
    &.present {
      background-color: #e8f0fe;
      color: #1a73e8;
    }

    // 未签到样式
    &.absent {
      background-color: #fce8e6;
      color: #d93025;
    }
  }

  .meeting-date {
    font-size: 26rpx;
    color: #999;
    margin-bottom: 8rpx;
    margin-right: 120rpx; // 新增：避免时间和标签重叠
  }

  .meeting-title {
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
    margin-bottom: 12rpx;
  }

  .meeting-details {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 8rpx;

    &.meeting-content {
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
  }
}

/* 加载状态和空状态 */
.loading-state,
.empty-state {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
  font-size: 28rpx;
  background-color: transparent;
}
</style>
