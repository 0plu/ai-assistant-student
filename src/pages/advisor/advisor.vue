<template>
  <view class="page-container">
    <CustomNavBar title="选择导师" showBack />
    <scroll-view scroll-y class="advisor-scroll">
      <view v-if="loading">加载中...</view>
      <view v-else>
        <!-- 当前导师（如果有） -->
        <view v-if="currentAdvisor" class="current-card">
          <text
            >当前导师：{{
              currentAdvisor.real_name || currentAdvisor.name
            }}</text
          >
          <button @click="clearAdvisor">更换</button>
        </view>
        <!-- 导师列表 -->
        <view class="teacher-list">
          <view
            v-for="teacher in teacherList"
            :key="teacher.id"
            class="teacher-item"
            @click="selectTeacher(teacher)"
          >
            <view class="teacher-info">
              <view class="teacher-name">{{
                teacher.real_name || teacher.name
              }}</view>
              <view class="teacher-id">工号：{{ teacher.name }}</view>
            </view>
            <view v-if="teacher.id === currentAdvisorId" class="selected-badge"
              >已选</view
            >
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import CustomNavBar from "@/components/CustomNavBar.vue";
import {
  getTeacherList,
  updateAdvisor,
  getStudentByUserId,
} from "@/services/student";

const teacherList = ref([]);
const currentAdvisorId = ref(null);
const currentAdvisor = ref(null);
const loading = ref(true);

onMounted(async () => {
  const userId = uni.getStorageSync("userId");
  if (!userId) return uni.reLaunch({ url: "/pages/login/login" });
  try {
    const [teachers, student] = await Promise.all([
      getTeacherList(),
      getStudentByUserId(userId),
    ]);
    teacherList.value = teachers;
    currentAdvisorId.value = student.advisor_id;
    if (currentAdvisorId.value) {
      currentAdvisor.value = teachers.find(
        (t) => t.id === currentAdvisorId.value,
      );
    }
  } catch (error) {
    uni.showToast({ title: "加载失败", icon: "none" });
  } finally {
    loading.value = false;
  }
});

const selectTeacher = async (teacher) => {
  // 如果点击的导师是当前已选导师，则跳转到导师详情页
  if (teacher.id === currentAdvisorId.value) {
    uni.navigateTo({
      url: `/pages/teacher-detail/teacher-detail?id=${teacher.id}`,
    });
    return;
  }
  // 否则弹出确认选择弹窗
  uni.showModal({
    title: "确认",
    content: `确定选择 ${teacher.real_name || teacher.name} 作为您的导师吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          const userId = uni.getStorageSync("userId");
          const student = await getStudentByUserId(userId);
          await updateAdvisor(student.id, teacher.id);
          uni.showToast({ title: "设置成功", icon: "success" });
          currentAdvisorId.value = teacher.id;
          currentAdvisor.value = teacher;
        } catch (error) {
          uni.showToast({ title: "设置失败", icon: "none" });
        }
      }
    },
  });
};
const clearAdvisor = () => {
  uni.showModal({
    title: "确认",
    content: "确定要解除当前导师吗？之后可以重新选择。",
    success: async (res) => {
      if (res.confirm) {
        try {
          const userId = uni.getStorageSync("userId");
          const student = await getStudentByUserId(userId);
          await updateAdvisor(student.id, null); // 设置为 null
          uni.showToast({ title: "已解除", icon: "success" });
          currentAdvisorId.value = null;
          currentAdvisor.value = null;
        } catch (error) {
          uni.showToast({ title: "操作失败", icon: "none" });
        }
      }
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

.advisor-scroll {
  flex: 1;
  padding: 30rpx;
}

.current-card {
  background-color: white;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  font-size: 28rpx;
  color: #333;

  button {
    background-color: #f1f3f4;
    color: #333;
    border: none;
    border-radius: 40rpx;
    padding: 12rpx 30rpx;
    font-size: 26rpx;
    line-height: 1.2;
    &::after {
      border: none;
    }
  }
}

.teacher-list {
  background-color: transparent;
}

.teacher-item {
  background-color: white;
  border-radius: 24rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  transition: background-color 0.2s;

  &:active {
    background-color: #f8f9fa;
  }

  .teacher-info {
    flex: 1;

    .teacher-name {
      font-size: 32rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 8rpx;
    }

    .teacher-id {
      font-size: 24rpx;
      color: #999;
    }
  }

  .selected-badge {
    background-color: #e8f0fe;
    color: #1a73e8;
    padding: 6rpx 16rpx;
    border-radius: 24rpx;
    font-size: 22rpx;
    font-weight: 500;
    margin-left: 20rpx;
  }
}

.loading {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
  font-size: 28rpx;
}
</style>
