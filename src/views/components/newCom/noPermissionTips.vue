<template>
  <div>
    <el-tooltip effect="light" placement="bottom">
      <template #content>
        <div class="no-permission-box">
          <!-- <el-image class="sales-img" :src="salesConsultant" :max-scale="6" :min-scale="1" :preview-src-list="[salesConsultant]" fit="cover" /> -->
          <img class="sales-img" src="@/assets/images/cardimg/sales-consultant.png" alt="" />
          <div>
            <div>暂无权限</div>
            <div>请联系销售顾问</div>
          </div>
        </div>
      </template>
      <slot></slot>
    </el-tooltip>
  </div>
</template>
<script setup>
import salesConsultant from '@/assets/images/cardimg/sales-consultant.png'
</script>

<style scoped lang="scss">
.no-permission-box {
  display: flex;
  align-items: center;
  font-family: AlibabaPuHuiTi_2_105_Heavy;
  font-size: 14px;
  color: #2c2c36;
  line-height: 20px;
  font-weight: bold;
  .sales-img {
    width: 80px;
    height: 80px;
    margin-right: 9px;
  }
}
</style>
