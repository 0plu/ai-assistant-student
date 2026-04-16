<template>
  <view class="page-container">
    <CustomNavBar title="签到" />
    <scroll-view scroll-y class="scan-scroll">
      <view class="content">
        <view class="scan-btn" @click="startScan">
          <image
            class="scan-icon"
            src="/static/images/scan.png"
            mode="aspectFit"
          />
          <text class="scan-text">点击扫码签到</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import CustomNavBar from "@/components/CustomNavBar.vue";
import { studentCheckin } from "@/services/attendance";
import { getStudentByUserId } from "@/services/student";

// 当前学生ID
const studentId = ref(null);

// 页面加载时获取学生信息
onMounted(async () => {
  const userId = uni.getStorageSync("userId");
  if (!userId) {
    uni.reLaunch({ url: "/pages/login/login" });
    return;
  }
  try {
    const student = await getStudentByUserId(userId);
    if (student) {
      studentId.value = student.id;
    } else {
      uni.showToast({ title: "未找到学生信息", icon: "none" });
    }
  } catch (error) {
    console.error("获取学生信息失败", error);
    uni.showToast({ title: "获取学生信息失败", icon: "none" });
  }
});

// 开始扫码
const startScan = () => {
  uni.scanCode({
    scanType: ["qrCode"], // 只扫描二维码
    success: async (res) => {
      try {
        const content = JSON.parse(res.result); // 解析二维码内容
        const meetingId = content.meetingId;
        if (!meetingId) {
          uni.showToast({ title: "无效的二维码", icon: "none" });
          return;
        }

        const result = await studentCheckin(meetingId, studentId.value); // 调用签到接口
        console.log("签到成功返回:", result);
        uni.showModal({
          title: "签到成功",
          content: "您已成功签到",
          showCancel: false,
        });
      } catch (err) {
        console.error("签到错误完整对象:", err);
        if (err.statusCode === 409) {
          uni.showToast({ title: "你已经签到过了", icon: "none" });
        } else if (err.message === "你不在该会议中" || err.statusCode === 404) {
          uni.showToast({ title: "你不在该会议中", icon: "none" });
        } else {
          uni.showToast({ title: err.message || "签到失败", icon: "none" });
        }
      }
    },
    fail: (err) => {
      console.log("取消扫码", err);
      uni.showToast({ title: "取消扫码", icon: "none" });
    },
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
.scan-scroll {
  flex: 1;
  padding: 30rpx;
}
.content {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 70vh;
}
.scan-btn {
  width: 300rpx;
  height: 300rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #1a73e8, #4a9eff);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 30rpx rgba(26, 115, 232, 0.3);
  transition: transform 0.2s;

  &:active {
    transform: scale(0.95);
  }

  .scan-icon {
    width: 100rpx;
    height: 100rpx;
    margin-bottom: 20rpx;
    filter: brightness(0) invert(1);
  }

  .scan-text {
    font-size: 32rpx;
    color: white;
    font-weight: 500;
  }
}
</style>
