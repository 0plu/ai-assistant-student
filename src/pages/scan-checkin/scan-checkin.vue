<template>
  <view class="page-container">
    <CustomNavBar title="扫码签到" showBack />
    <view class="scan-area">
      <button class="scan-btn" @click="scan">开始扫码</button>
    </view>
  </view>
</template>

<script setup>
import CustomNavBar from "@/components/CustomNavBar.vue";
import { studentCheckin } from "@/services/attendance";
import { getStudentByUserId } from "@/services/student";

const scan = () => {
  uni.scanCode({
    scanType: ["qrCode"],
    success: async (res) => {
      try {
        const content = JSON.parse(res.result);
        if (!content.meetingId) {
          uni.showToast({ title: "无效二维码", icon: "none" });
          return;
        }
        const userId = uni.getStorageSync("userId");
        const student = await getStudentByUserId(userId);
        if (!student) {
          uni.showToast({ title: "未找到学生信息", icon: "none" });
          return;
        }
        await studentCheckin(content.meetingId, student.id);
        uni.showToast({ title: "签到成功", icon: "success" });
      } catch (e) {
        uni.showToast({ title: "签到失败", icon: "none" });
      }
    },
    fail: () => {
      uni.showToast({ title: "取消扫码", icon: "none" });
    },
  });
};
</script>

<style lang="scss">
.scan-area {
  display: flex;
  justify-content: center;
  margin-top: 200rpx;
}
.scan-btn {
  width: 300rpx;
  height: 90rpx;
  background-color: #1a73e8;
  color: white;
  border-radius: 45rpx;
  font-size: 32rpx;
}
</style>
