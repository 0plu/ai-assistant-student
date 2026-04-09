<template>
  <view class="login-container">
    <view class="page-title">学生端</view>
    <!-- 登录表单 -->
    <view v-if="!isRegister" class="form-area">
      <uni-forms ref="loginForm" :modelValue="loginData" :rules="rules">
        <uni-forms-item label="学号" name="studentId">
          <uni-easyinput
            v-model="loginData.studentId"
            type="number"
            placeholder="请输入学号"
          />
        </uni-forms-item>
        <uni-forms-item label="密码" name="password">
          <uni-easyinput
            v-model="loginData.password"
            type="password"
            placeholder="请输入密码"
          />
        </uni-forms-item>
      </uni-forms>
      <button class="btn-login" @click="handleLogin">登录</button>
      <view class="switch-link">
        <text @click="isRegister = true">还没有账号？立即注册</text>
      </view>
    </view>

    <!-- 注册表单 -->
    <view v-else class="form-area">
      <uni-forms ref="registerForm" :modelValue="registerData" :rules="rules">
        <uni-forms-item label="学号" name="studentId">
          <uni-easyinput
            v-model="registerData.studentId"
            type="number"
            placeholder="请输入学号"
          />
        </uni-forms-item>
        <uni-forms-item label="密码" name="password">
          <uni-easyinput
            v-model="registerData.password"
            type="password"
            placeholder="请输入密码"
          />
        </uni-forms-item>
      </uni-forms>
      <button class="btn-login" @click="handleRegister">注册</button>
      <view class="switch-link">
        <text @click="isRegister = false">已有账号？立即登录</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { signIn, signUp, getProfile, createProfile } from "@/utils/supabase";
import { createStudentRecord, getStudentByUserId } from "@/services/student";

const isRegister = ref(false);
const loginData = ref({ studentId: "", password: "" });
const registerData = ref({ studentId: "", password: "" });

const rules = {
  studentId: {
    rules: [
      { required: true, errorMessage: "学号不能为空" },
      { pattern: /^\d{5,20}$/, errorMessage: "学号格式不正确（5-20位数字）" },
    ],
  },
  password: {
    rules: [
      { required: true, errorMessage: "密码不能为空" },
      { minLength: 6, errorMessage: "密码至少6位" },
    ],
  },
};

const loginForm = ref(null);
const registerForm = ref(null);

// 登录
const handleLogin = async () => {
  try {
    await loginForm.value.validate();
    uni.showLoading({ title: "登录中..." });
    const email = loginData.value.studentId + "@local.dev";
    const res = await signIn(email, loginData.value.password);
    if (res.access_token) {
      uni.setStorageSync("token", res.access_token);
      uni.setStorageSync("userRole", "student");
      uni.setStorageSync("userId", res.user.id);

      // 获取学生信息，用于保存学号到本地（可选）
      const student = await getStudentByUserId(res.user.id);
      if (student) {
        uni.setStorageSync("studentId", student.student_id);
        uni.setStorageSync("studentName", student.name || "");
      }

      // 确保 profile 存在（如果不存在则创建）
      let profile = await getProfile(res.user.id);
      if (!profile) {
        await createProfile(userId, loginData.value.studentId, "student");
      }

      uni.hideLoading();
      uni.showToast({ title: "登录成功", icon: "success" });
      uni.reLaunch({ url: "/pages/profile/profile" });
    }
  } catch (e) {
    uni.hideLoading();
    uni.showToast({ title: e.message || "登录失败", icon: "none" });
  }
};

// 注册
const handleRegister = async () => {
  try {
    await registerForm.value.validate();
    uni.showLoading({ title: "注册中..." });
    const email = registerData.value.studentId + "@local.dev";
    const result = await signUp(email, registerData.value.password);

    if (result.access_token) {
      uni.setStorageSync("token", result.access_token);

      // 创建 students 记录（姓名先为空）
      await createStudentRecord(result.user.id, registerData.value.studentId);
      // 创建 profile 记录（姓名空）
      await createProfile(
        result.user.id,
        registerData.value.studentId,
        "student",
      );

      // 清除 token，避免自动登录
      uni.removeStorageSync("token");
    }

    uni.hideLoading();
    uni.showToast({ title: "注册成功", icon: "success" });

    isRegister.value = false;
    loginData.value.studentId = registerData.value.studentId;
    loginData.value.password = "";
    registerData.value.password = "";
  } catch (e) {
    uni.hideLoading();
    uni.showToast({ title: e.message || "注册失败", icon: "none" });
  }
};
</script>
<style lang="scss">
.login-container {
  position: relative;
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 40rpx;
  box-sizing: border-box;
}
.page-title {
  position: absolute;
  top: 420rpx;
  left: 50%;
  transform: translateX(-50%);
  font-size: 80rpx;
  font-weight: bold;
  color: #1a73e8;
}
.form-area {
  width: 100%;
}
.btn-login {
  width: 100%;
  height: 90rpx;
  background-color: #1a73e8;
  color: white;
  border-radius: 45rpx;
  font-size: 32rpx;
  margin-top: 60rpx;
  border: none;
  &::after {
    border: none;
  }
}
.switch-link {
  margin-top: 40rpx;
  text-align: center;
  font-size: 28rpx;
  color: #1a73e8;
}
</style>
