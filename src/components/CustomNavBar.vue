<script setup>
const { safeAreaInsets } = uni.getSystemInfoSync();
const props = defineProps({
  title: String,
  showBack: { type: Boolean, default: false }, // 控制返回按钮显示
});

const emit = defineEmits(["back"]);

const handleBack = () => {
  emit("back");
  // 默认返回上一页
  const pages = getCurrentPages();
  if (pages.length > 1) {
    uni.navigateBack();
  }
};
</script>

<template>
  <view class="navbar" :style="{ paddingTop: safeAreaInsets?.top + 'px' }">
    <view v-if="showBack" class="back-btn" @click="handleBack">
      <image class="title-icon" src="@/static/svg/返回.svg" mode="aspectFit" />
    </view>
    <text class="title"> {{ title }} </text>
  </view>
</template>

<style scoped lang="scss">
.navbar {
  position: relative;
  height: 170rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #1a73e8, #4a9eff);
  .title {
    font-size: 40rpx;
    font-weight: 800;
    color: white;
  }

  .back-btn {
    position: absolute;
    left: 20rpx;
    margin: 0 20rpx;
    display: flex;
    align-items: center;

    .title-icon {
      width: 27px;
      height: 27px;
    }
  }
}
</style>
