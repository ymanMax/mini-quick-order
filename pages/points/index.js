const app = getApp()

Page({
  data: {
    currentPoints: 8850,
    pointsRecords: [],
    coupons: [
      { id: 1, name: '满100减20', value: 20, minOrderAmount: 100, pointsNeeded: 500, status: 'available' },
      { id: 2, name: '满200减50', value: 50, minOrderAmount: 200, pointsNeeded: 1200, status: 'available' },
      { id: 3, name: '满300减80', value: 80, minOrderAmount: 300, pointsNeeded: 2000, status: 'available' },
      { id: 4, name: '满50减10', value: 10, minOrderAmount: 50, pointsNeeded: 200, status: 'available' },
      { id: 5, name: '无门槛减5元', value: 5, minOrderAmount: 0, pointsNeeded: 100, status: 'available' },
    ],
    showSuccessModal: false,
    redeemedCoupon: null,
  },

  onLoad() {
    this.loadPointsRecords()
  },

  loadPointsRecords() {
    const records = [
      { id: 1, type: 'earn', amount: 350, source: '订单消费', orderNo: '202412130001', createTime: '2024-12-13 12:30:00', description: '消费350元，获得350积分' },
      { id: 2, type: 'earn', amount: 188, source: '订单消费', orderNo: '202412120005', createTime: '2024-12-12 18:45:00', description: '消费188元，获得188积分' },
      { id: 3, type: 'spend', amount: -500, source: '积分兑换', orderNo: 'COUPON2024121001', createTime: '2024-12-10 10:20:00', description: '兑换满100减20优惠券' },
      { id: 4, type: 'earn', amount: 268, source: '订单消费', orderNo: '202412100003', createTime: '2024-12-10 14:15:00', description: '消费268元，获得268积分' },
      { id: 5, type: 'earn', amount: 156, source: '订单消费', orderNo: '202412090002', createTime: '2024-12-09 19:30:00', description: '消费156元，获得156积分' },
      { id: 6, type: 'earn', amount: 420, source: '订单消费', orderNo: '202412080008', createTime: '2024-12-08 11:25:00', description: '消费420元，获得420积分' },
      { id: 7, type: 'spend', amount: -100, source: '积分兑换', orderNo: 'COUPON2024120502', createTime: '2024-12-05 09:40:00', description: '兑换无门槛减5元优惠券' },
      { id: 8, type: 'earn', amount: 88, source: '订单消费', orderNo: '202412050001', createTime: '2024-12-05 13:50:00', description: '消费88元，获得88积分' },
    ]

    this.setData({
      pointsRecords: records
    })
  },

  goBack() {
    wx.navigateBack()
  },

  redeemCoupon(e) {
    const { id } = e.currentTarget.dataset
    const coupon = this.data.coupons.find(item => item.id === id)
    const currentPoints = this.data.currentPoints

    if (!coupon) {
      app.toast('优惠券不存在')
      return
    }

    if (coupon.pointsNeeded > currentPoints) {
      app.toast('积分不足，无法兑换')
      return
    }

    wx.showModal({
      title: '积分兑换',
      content: `确定要使用${coupon.pointsNeeded}积分兑换${coupon.name}优惠券吗？`,
      success: (res) => {
        if (res.confirm) {
          this.confirmRedeem(coupon)
        }
      }
    })
  },

  confirmRedeem(coupon) {
    const newPoints = this.data.currentPoints - coupon.pointsNeeded
    const redeemedRecord = {
      id: Date.now(),
      type: 'spend',
      amount: -coupon.pointsNeeded,
      source: '积分兑换',
      orderNo: 'COUPON' + Date.now(),
      createTime: new Date().toLocaleString('zh-CN'),
      description: coupon.name
    }

    this.setData({
      currentPoints: newPoints,
      pointsRecords: [redeemedRecord, ...this.data.pointsRecords],
      redeemedCoupon: coupon,
      showSuccessModal: true
    })
  },

  closeSuccessModal() {
    this.setData({
      showSuccessModal: false,
      redeemedCoupon: null
    })
  }
})
