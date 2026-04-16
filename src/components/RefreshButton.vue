<template>
  <view
    class="refresh-btn"
    :class="{ spinning: isSpinning }"
    @click="handleRefresh"
  >
    <image class="refresh-icon" src="@/static/svg/刷新.svg" mode="aspectFit" />
  </view>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({
  refreshFn: {
    type: Function,
    required: true,
  },
});

const isSpinning = ref(false);

const handleRefresh = async () => {
  if (isSpinning.value) return;
  isSpinning.value = true;
  try {
    await props.refreshFn();
  } finally {
    isSpinning.value = false;
  }
};
</script>

<style lang="scss" scoped>
.refresh-btn {
  position: fixed;
  right: 36rpx;
  bottom: 80rpx;
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background-color: #1a73e8;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8rpx 24rpx rgba(26, 115, 232, 0.4);
  z-index: 999;

  .refresh-icon {
    width: 44rpx;
    height: 44rpx;
  }
}

.spinning .refresh-icon {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
