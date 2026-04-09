<template>
  <view class="page-container">
    <CustomNavBar title="教师信息" showBack />
    <scroll-view scroll-y class="detail-scroll">
      <view class="card" v-if="teacher">
        <view class="card-title">基本信息</view>
        <view class="info-item"
          >姓名：{{ teacher.real_name || teacher.name }}</view
        >
        <view class="info-item">工号：{{ teacher.name }}</view>
        <view class="info-item">电话：{{ teacher.phone || "未填写" }}</view>
        <view class="info-item">邮箱：{{ teacher.email || "未填写" }}</view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import CustomNavBar from "@/components/CustomNavBar.vue";
import { getTeacherById } from "@/services/student"; // 需要实现此 API

const teacher = ref(null);

onLoad(async (options) => {
  if (!options.id) return uni.navigateBack();
  try {
    const res = await getTeacherById(options.id);
    teacher.value = res;
  } catch (error) {
    uni.showToast({ title: "加载失败", icon: "none" });
  }
});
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
}
.card {
  background-color: white;
  border-radius: 24rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  .card-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #1a73e8;
    margin-bottom: 30rpx;
    border-bottom: 2rpx solid #f0f0f0;
    padding-bottom: 20rpx;
  }
  .info-item {
    font-size: 28rpx;
    color: #333;
    margin-bottom: 20rpx;
  }
}
</style>
