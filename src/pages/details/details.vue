<template>
  <view class="page-container">
    <CustomNavBar title="我的信息" showBack @back="handleBack" />
    <scroll-view scroll-y class="details-scroll">
      <!-- 基本信息卡片 -->
      <view class="card" style="box-shadow: none">
        <view class="card-title">
          <image
            class="title-icon"
            src="@/static/svg/人群.svg"
            mode="aspectFit"
          />
          编辑基本信息
        </view>

        <uni-forms ref="studentForm" :modelValue="studentInfo" :rules="rules">
          <uni-forms-item label="姓名" name="name" required>
            <uni-easyinput
              v-model="studentInfo.name"
              placeholder="请输入姓名"
            />
          </uni-forms-item>

          <uni-forms-item label="班级" name="class_name" required>
            <uni-easyinput
              v-model="studentInfo.class_name"
              placeholder="班级"
            />
          </uni-forms-item>

          <uni-forms-item label="学号" name="student_id" required>
            <uni-easyinput
              v-model="studentInfo.student_id"
              placeholder="学号"
              :disabled="true"
            />
          </uni-forms-item>

          <uni-forms-item label="绩点成绩" name="gpa">
            <uni-easyinput
              v-model="studentInfo.gpa"
              type="digit"
              placeholder="0.00"
            />
            <view class="input-hint">支持两位小数</view>
          </uni-forms-item>

          <!-- 电话 -->
          <uni-forms-item label="电话" name="phone">
            <uni-easyinput
              v-model="studentInfo.phone"
              type="text"
              placeholder="请输入电话号码"
            />
          </uni-forms-item>

          <!-- 邮箱 -->
          <uni-forms-item label="邮箱" name="email">
            <uni-easyinput
              v-model="studentInfo.email"
              type="text"
              placeholder="请输入邮箱地址"
            />
          </uni-forms-item>

          <!-- 获奖情况卡片（保留） -->
          <uni-forms-item label="" :label-width="0" class="no-style-item">
            <view class="card record-section">
              <view class="subsection-title">
                <view class="title-left">
                  <image
                    class="title-icon"
                    src="@/static/svg/奖杯.svg"
                    mode="aspectFit"
                  />
                  获奖情况
                </view>
                <view class="add-btn" @click="openEditPopup(-1)">+ 添加</view>
              </view>
              <ul class="record-list">
                <li
                  v-for="(award, index) in awards"
                  :key="index"
                  class="record-item"
                >
                  <view
                    class="record-content-wrapper"
                    @click="openEditPopup(index, award)"
                  >
                    <text class="record-content-text">{{
                      award.name || "无内容"
                    }}</text>
                    <text class="record-date">{{ award.date }}</text>
                  </view>
                  <view class="record-actions">
                    <image
                      class="icon-del"
                      src="@/static/svg/删除.svg"
                      mode="aspectFit"
                      @click.stop="deleteRecord(index)"
                    />
                  </view>
                </li>
              </ul>
            </view>
          </uni-forms-item>
        </uni-forms>
      </view>

      <!-- 底部按钮 -->
      <view class="action-buttons">
        <button class="btn btn-secondary" @click="handleCancel">取消</button>
        <button class="btn btn-primary" @click="handleSave">保存修改</button>
      </view>
    </scroll-view>

    <!-- 编辑弹窗 -->
    <uni-popup
      ref="editPopup"
      type="center"
      :safe-area="false"
      @change="
        (e) => {
          if (!e.show) showEditPopup = false;
        }
      "
    >
      <view class="edit-popup-content">
        <view class="popup-header">
          <text class="popup-title"
            >{{ currentEditIndex === -1 ? "新增" : "编辑" }}记录</text
          >
          <text class="close-btn" @click="showEditPopup = false">×</text>
        </view>
        <view class="popup-body">
          <view class="form-item">
            <label class="form-label">内容</label>
            <uni-easyinput
              v-model="currentEditItem.content"
              type="textarea"
              :autoHeight="true"
              placeholder="请输入内容"
            />
          </view>
          <view class="form-item">
            <label class="form-label">日期</label>
            <uni-easyinput
              v-model="currentEditItem.date"
              type="text"
              placeholder="如 2025-03-01"
            />
          </view>
        </view>
        <view class="popup-footer">
          <button class="btn btn-secondary" @click="showEditPopup = false">
            取消
          </button>
          <button class="btn btn-primary" @click="saveEdit">保存</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script setup>
import { ref, watch } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import CustomNavBar from "@/components/CustomNavBar.vue";
import { getStudentByUserId, updateStudentAPI } from "@/services/student";

const studentId = ref("");

const studentInfo = ref({
  name: "",
  student_id: "",
  class_name: "",
  gpa: null,
  phone: "",
  email: "",
  // 注意：is_focused 保留但不在界面显示，提交时原样传回
  is_focused: false,
});
const awards = ref([]);

const studentForm = ref(null);

const rules = {
  name: {
    rules: [{ required: true, errorMessage: "姓名不能为空" }],
  },
  student_id: {
    rules: [{ required: true, errorMessage: "学号不能为空" }],
  },
  class_name: {
    rules: [{ required: true, errorMessage: "班级不能为空" }],
  },
  gpa: {
    rules: [
      {
        pattern: /^\d+(\.\d{1,2})?$/,
        errorMessage: "绩点格式错误（最多两位小数）",
      },
    ],
  },
};

onLoad(async () => {
  const userId = uni.getStorageSync("userId");
  if (!userId) {
    uni.reLaunch({ url: "/pages/login/login" });
    return;
  }
  try {
    const student = await getStudentByUserId(userId);
    if (student) {
      studentId.value = student.id;
      studentInfo.value = {
        name: student.name,
        student_id: student.student_id || "",
        class_name: student.class_name || "",
        gpa: student.gpa ? student.gpa.toFixed(2) : null,
        phone: student.phone || "",
        email: student.email || "",
        is_focused: student.is_focused || false,
      };
      awards.value = student.awards || [];
    } else {
      uni.showToast({ title: "学生信息不存在", icon: "none" });
    }
  } catch (error) {
    uni.showToast({ title: "加载失败", icon: "none" });
  }
});

const handleBack = () => uni.navigateBack();
const handleCancel = () => uni.navigateBack();

const handleSave = async () => {
  try {
    await studentForm.value.validate();
  } catch (e) {
    return;
  }

  const postData = {
    name: studentInfo.value.name,
    student_id: studentInfo.value.student_id,
    class_name: studentInfo.value.class_name,
    gpa: studentInfo.value.gpa ? Number(studentInfo.value.gpa) : null,
    phone: studentInfo.value.phone || null,
    email: studentInfo.value.email || null,
    is_focused: studentInfo.value.is_focused,
    awards: awards.value,
  };

  try {
    await updateStudentAPI(studentId.value, postData);

    // 更新本地存储中的姓名
    uni.setStorageSync("studentName", studentInfo.value.name);

    uni.showToast({ title: "保存成功", icon: "success" });
    // 触发事件，通知个人页更新
    uni.$emit("studentInfoUpdated");
    setTimeout(() => uni.navigateBack(), 1500);
  } catch (error) {
    console.error("保存失败", error);
    uni.showToast({ title: error.message || "保存失败", icon: "none" });
  }
};

// 弹窗控制（仅用于获奖记录）
const showEditPopup = ref(false);
const currentEditList = ref("award"); // 固定为 award
const currentEditIndex = ref(-1);
const currentEditItem = ref({ content: "", date: "" });

const openEditPopup = (index = -1, item = { content: "", date: "" }) => {
  currentEditList.value = "award";
  currentEditIndex.value = index;
  currentEditItem.value = {
    content: item.name || "",
    date: item.date || "",
  };
  showEditPopup.value = true;
};

const saveEdit = () => {
  if (!currentEditItem.value.content?.trim()) {
    uni.showToast({ title: "内容不能为空", icon: "none" });
    return;
  }
  if (currentEditIndex.value === -1) {
    // 新增
    awards.value.push({
      name: currentEditItem.value.content,
      date: currentEditItem.value.date,
    });
  } else {
    // 编辑
    awards.value[currentEditIndex.value] = {
      name: currentEditItem.value.content,
      date: currentEditItem.value.date,
    };
  }
  showEditPopup.value = false;
};

const deleteRecord = (index) => {
  uni.showModal({
    title: "提示",
    content: "确定删除该条记录吗？",
    success: (res) => {
      if (res.confirm) {
        awards.value.splice(index, 1);
      }
    },
  });
};

const editPopup = ref(null);
watch(showEditPopup, (val) => {
  if (val) editPopup.value?.open("center");
  else editPopup.value?.close();
});
</script>

<style lang="scss">
.page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.details-scroll {
  height: 100vh;
  padding: 0 30rpx 30rpx;
  background-color: white;
  box-sizing: border-box;
  ::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
    color: transparent;
  }
}

/* 卡片通用 */
.card {
  background-color: white;
  border-radius: 24rpx;
  padding: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 36rpx;
  font-weight: 600;
  margin-bottom: 30rpx;
  color: #333;
  display: flex;
  align-items: center;
  border-bottom: 2rpx solid #f0f0f0;
  padding-bottom: 20rpx;

  .title-icon {
    width: 30px;
    height: 27px;
    margin-right: 20rpx;
  }
}

/* 学生头像 */
.student-avatar-large {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #4a9eff, #1a73e8);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  font-weight: bold;
  margin-right: 30rpx;
  flex-shrink: 0;
}

/* 表单元素辅助 */
.input-hint {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
}

/* 开关样式 */
.switch-wrapper {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.switch-status {
  font-size: 28rpx;
  color: #333;
}

/* 网格布局 */
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30rpx;
  margin-top: 10rpx;
}

/* 记录区块 */
.record-section {
  margin-top: 30rpx;
}

.subsection-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #1a73e8;
  margin-bottom: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;

  .title-left {
    display: flex;
    align-items: center;

    .title-icon {
      width: 30px;
      height: 27px;
      margin-right: 20rpx;
    }
  }
}

.add-btn {
  background-color: #e8f0fe;
  color: #1a73e8;
  border: none;
  border-radius: 40rpx;
  padding: 10rpx 24rpx;
  font-size: 24rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.record-list {
  list-style: none;
  background-color: white;
  border-radius: 20rpx;
  padding: 0;
}

.record-item {
  // 改为垂直排列还是保持水平？我们需要左边内容区域占满，右边放删除按钮
  // 建议使用 flex 行布局，左边内容区域 flex:1，右边固定宽度放删除按钮
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 2rpx dashed #eee;
  &:last-child {
    border-bottom: none; // 最后一项无虚线
  }

  .record-content-wrapper {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-width: 0; // 防止溢出
    padding: 16rpx 16rpx;
    .record-content-text {
      flex: 1;
      font-size: 28rpx;
      color: #333;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      word-break: break-word;
      margin-right: 20rpx;
    }
    .record-date {
      font-size: 24rpx;
      color: #999;
      white-space: nowrap;
      margin-left: 10rpx;
    }
  }

  .record-actions {
    margin-left: 16rpx;
    .icon-del {
      width: 20px;
      height: 18px;
    }
  }
}

.icon-btn {
  font-size: 32rpx;
  color: #999;
  padding: 8rpx;
}

.empty-state {
  color: #999;
  padding: 40rpx;
  text-align: center;
  background: #f9f9f9;
  border-radius: 20rpx;
  border: 2rpx dashed #ccc;
}

/* 底部按钮 */
.action-buttons {
  display: flex;
  gap: 30rpx;
}

.btn {
  flex: 1;
  padding: 24rpx 0;
  border: none;
  border-radius: 50rpx;
  font-size: 32rpx;
  font-weight: 500;
  text-align: center;
  background-color: transparent;
}

.btn-primary {
  background-color: #1a73e8;
  color: white;
}

.btn-secondary {
  background-color: #f1f3f4;
  color: #333;
}

.no-style-item {
  padding: 0 !important;
  margin: 0 !important;
  background: transparent !important;
  border: none !important;

  // 使用 ::v-deep 穿透组件，隐藏 label 区域
  ::v-deep .uni-forms-item__label {
    display: none !important; // 彻底隐藏 label 元素
  }

  // 调整内容区域，去除左边距和内边距
  ::v-deep .uni-forms-item__content {
    margin-left: 0 !important;
    padding: 0 !important;
    width: 100% !important;
  }
}

/* 编辑弹窗样式 */
.edit-popup-content {
  width: 600rpx;
  background-color: white;
  border-radius: 24rpx;
  overflow: hidden;
  padding: 30rpx;
  box-sizing: border-box;
}
.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
  .popup-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333;
  }
  .close-btn {
    font-size: 40rpx;
    color: #999;
    padding: 0 10rpx;
  }
}
.popup-body {
  margin-bottom: 40rpx;
  .form-item {
    margin-bottom: 24rpx;
  }
  .form-label {
    font-size: 28rpx;
    color: #555;
    margin-bottom: 10rpx;
    display: block;
  }
}
.popup-footer {
  display: flex;
  gap: 20rpx;
  .btn {
    flex: 1;
    padding: 20rpx 0;
    font-size: 28rpx;
  }
}

.meeting-list {
  list-style: none;
  padding: 0;
  margin: 0;

  .meeting-item {
    padding: 20rpx 0;
    border-bottom: 2rpx dashed #eee;

    &:last-child {
      border-bottom: none;
    }

    .meeting-title {
      font-size: 30rpx;
      font-weight: 500;
      color: #333;
      margin-bottom: 8rpx;
    }

    .meeting-time,
    .meeting-location {
      font-size: 24rpx;
      color: #999;
      margin-top: 4rpx;
    }
  }
}
</style>
