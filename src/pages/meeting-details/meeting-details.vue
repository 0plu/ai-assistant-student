<template>
  <view class="page-container">
    <CustomNavBar title="会议详情" showBack />
    <scroll-view scroll-y class="detail-scroll" v-if="!loading">
      <!-- 会议标题卡片 -->
      <view class="card">
        <view class="meeting-main-title">{{ meeting.title }}</view>
        <!-- 签到状态标签 -->
        <view class="attendance-status" :class="attendanceStatus">
          {{ attendanceStatus === "present" ? "✅ 已签到" : "⏳ 未签到" }}
        </view>
      </view>

      <!-- 会议信息卡片（只读） -->
      <view class="card">
        <view class="card-title">
          <image
            class="title-icon"
            src="@/static/svg/详细信息.svg"
            mode="aspectFit"
          />
          详细信息
        </view>
        <view class="info-item">
          <text class="info-label">时间：</text>
          <text class="info-value">{{ formatTime(meeting.meeting_time) }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">地点：</text>
          <text class="info-value">{{ meeting.location }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">内容：</text>
          <text class="info-value">{{ meeting.content }}</text>
        </view>
      </view>

      <!-- 参会学生列表（只读） -->
    </scroll-view>
    <view v-else class="loading">加载中...</view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import CustomNavBar from "@/components/CustomNavBar.vue";
import { getMeetingDetailAPI } from "@/services/meeting";
import { getAttendanceByMeetingAndStudent } from "@/services/attendance";
import { getStudentByUserId } from "@/services/student";

const meeting = ref({});

const currentStudentId = ref(null);
const attendanceStatus = ref("absent"); // 'present' 或 'absent'
const loading = ref(true);

onLoad(async (options) => {
  const meetingId = options.id;
  if (!meetingId) {
    uni.showToast({ title: "参数错误", icon: "none" });
    uni.navigateBack();
    return;
  }

  const userId = uni.getStorageSync("userId");
  if (!userId) {
    uni.reLaunch({ url: "/pages/login/index" });
    return;
  }

  try {
    const student = await getStudentByUserId(userId);
    if (!student) {
      uni.showToast({ title: "未找到学生信息", icon: "none" });
      uni.navigateBack();
      return;
    }
    currentStudentId.value = student.id;

    // 分开获取数据，避免一个接口失败导致全部失败
    const meetingData = await getMeetingDetailAPI(meetingId);
    meeting.value = meetingData;

    const attendance = await getAttendanceByMeetingAndStudent(
      meetingId,
      student.id,
    );
    attendanceStatus.value = attendance?.status || "absent";
  } catch (error) {
    console.error("加载失败", error);
    uni.showToast({ title: "加载失败", icon: "none" });
  } finally {
    loading.value = false;
  }
});

const formatTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${d.getMinutes()}`;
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

.detail-scroll {
  flex: 1;
  padding: 30rpx;
  ::-webkit-scrollbar {
    display: none;
  }
}

.card {
  background-color: white;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #1a73e8;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  border-bottom: 2rpx solid #f0f0f0;
  padding-bottom: 20rpx;
  .title-icon {
    width: 40rpx;
    height: 40rpx;
    margin-right: 16rpx;
  }
}

.meeting-main-title {
  font-size: 48rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 20rpx;
  line-height: 1.3;
}

.attendance-status {
  display: inline-block;
  padding: 12rpx 30rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: 500;
  &.present {
    background-color: #e8f0fe;
    color: #1a73e8;
  }
  &.absent {
    background-color: #fce8e6;
    color: #d93025;
  }
}

.info-item {
  display: flex;
  margin-bottom: 16rpx;
  font-size: 28rpx;
  .info-label {
    width: 100rpx;
    color: #999;
  }
  .info-value {
    flex: 1;
    color: #333;
    word-break: break-word;
  }
}

.loading {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
  font-size: 32rpx;
}
</style>
