<script>
export default {
  onLaunch: function () {
    const token = uni.getStorageSync("token");
    if (!token) {
      uni.reLaunch({ url: "/pages/login/login" });
    }
    // 如果已登录，但当前在登录页，应跳转首页，但 `reLaunch` 会处理，无需额外逻辑
  },
};
</script>

<style lang="scss">
@import url("@/assets/styles/common.css");
page {
  background-color: #f7f7f7;
  height: 100%;
  display: flex;
  flex-direction: column;
}
view,
navigator,
input,
scroll-view {
  box-sizing: border-box;
}

scroll-view {
  flex: 1;
  height: 100%;
  overflow: hidden;
}

.btn::after {
  border: none;
}
</style>
