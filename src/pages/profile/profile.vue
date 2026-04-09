<template>
  <view class="page-container">
    <CustomNavBar title="个人中心" />
    <scroll-view scroll-y class="profile-scroll">
      <!-- 用户信息卡片 -->
      <view class="user-card" @click="goToDetail">
        <view class="avatar">
          <image src="/static/images/default-avatar.png" mode="aspectFill" />
        </view>
        <view class="user-info">
          <view class="user-name">{{ displayName }}</view>
          <view class="user-role">学生</view>
        </view>
      </view>

      <!-- 菜单列表 -->
      <view class="menu-list">
        <view class="menu-item" @click="goToAdvisor">
          <image
            class="menu-icon"
            src="/static/svg/导师.svg"
            mode="aspectFit"
          />
          <text class="menu-label">我的导师</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="goToSettings">
          <image
            class="menu-icon"
            src="/static/svg/账号设置.svg"
            mode="aspectFit"
          />
          <text class="menu-label">设置</text>
          <text class="menu-arrow">›</text>
        </view>

        <view class="menu-item" @click="logout">
          <image
            class="menu-icon"
            src="/static/svg/退出.svg"
            mode="aspectFit"
          />
          <text class="menu-label">退出登录</text>
          <text class="menu-arrow">›</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { onShow } from "@dcloudio/uni-app";
import CustomNavBar from "@/components/CustomNavBar.vue";

// 从本地存储获取用户名
const userName = ref(uni.getStorageSync("userName") || "学生");

const studentName = ref(uni.getStorageSync("studentName") || "");
const studentId = ref(uni.getStorageSync("studentId") || "");

const displayName = computed(() => {
  return studentName.value || studentId.value || "未知";
});

const loadFromStorage = () => {
  studentName.value = uni.getStorageSync("studentName") || "";
  studentId.value = uni.getStorageSync("studentId") || "";
};

onShow(() => {
  loadFromStorage();
});

const onStudentInfoUpdated = () => {
  loadFromStorage();
};

onMounted(() => {
  uni.$on("studentInfoUpdated", onStudentInfoUpdated);
});

onUnmounted(() => {
  uni.$off("studentInfoUpdated", onStudentInfoUpdated);
});

// 退出登录
const logout = () => {
  uni.showModal({
    title: "提示",
    content: "确定退出登录吗？",
    success: (res) => {
      if (res.confirm) {
        uni.clearStorageSync();
        uni.reLaunch({ url: "/pages/login/login" });
      }
    },
  });
};

// 占位功能（可后续扩展）
const goToSettings = () => uni.showToast({ title: "敬请期待", icon: "none" });

const goToDetail = () => {
  uni.navigateTo({
    url: "/pages/details/details",
  });
};

const goToAdvisor = () => {
  uni.navigateTo({ url: "/pages/advisor/advisor" });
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
.profile-scroll {
  flex: 1;
  padding: 30rpx;
}
.user-card {
  background-color: white;
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  .avatar {
    width: 120rpx;
    height: 120rpx;
    border-radius: 50%;
    overflow: hidden;
    margin-right: 30rpx;
    image {
      width: 100%;
      height: 100%;
    }
  }
  .user-info {
    flex: 1;
    .user-name {
      font-size: 40rpx;
      font-weight: 600;
      color: #333;
      margin-bottom: 10rpx;
    }
    .user-role {
      font-size: 28rpx;
      color: #999;
    }
  }
}
.menu-list {
  background-color: white;
  border-radius: 24rpx;
  padding: 0 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  .menu-item {
    display: flex;
    align-items: center;
    padding: 30rpx 0;
    border-bottom: 2rpx solid #f0f0f0;
    &:last-child {
      border-bottom: none;
    }
    .menu-icon {
      width: 40rpx;
      height: 40rpx;
      margin-right: 20rpx;
    }
    .menu-label {
      flex: 1;
      font-size: 32rpx;
      color: #333;
    }
    .menu-arrow {
      font-size: 40rpx;
      color: #ccc;
    }
  }
}
</style>
