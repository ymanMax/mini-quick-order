const app = getApp()

Page({
  data: {
    bookId: '',
    orderInfo: {},
    // mock数据
    mockOrderInfo: {
      orderNo: '202412180001',
      reservationName: '张三',
      reservationPhone: '13800138000',
      reservationDate: '2024-12-18 18:30:00',
      orderTm: '2024-12-18 18:30',
      remark: '不要辣',
      rejectReason: '',
      reservationStatus: 1,
      payStatus: false,
      totalPrice: 288.50,
      depositPrice: 50.00,
      restaurantInfo: {
        name: '小王中餐厅',
        address: '北京市朝阳区建国路88号',
        phone: '010-88888888'
      },
      orderDishesModels: [
        {
          dishesNum: 2,
          dishesPrice: 68.00,
          dishesModel: {
            name: '宫保鸡丁',
            img: '/images/dish1.jpg'
          }
        },
        {
          dishesNum: 1,
          dishesPrice: 88.00,
          dishesModel: {
            name: '清蒸鲈鱼',
            img: '/images/dish2.jpg'
          }
        },
        {
          dishesNum: 3,
          dishesPrice: 28.50,
          dishesModel: {
            name: '扬州炒饭',
            img: '/images/dish3.jpg'
          }
        }
      ],
      sharers: [
        {
          userId: 1,
          userName: '张三',
          avatar: '/images/avatar1.jpg',
          paidAmount: 0,
          isPaid: false
        }
      ]
    }
  },
  onLoad: function (options) {
    const { id } = options;
    this.setData({
      bookId: id,
    });
    // 使用mock数据
    this.setData({
      orderInfo: this.data.mockOrderInfo
    });
    this.setData({
      orderStatus: '待支付'
    });
  },
  onShow: function () {

  },
  onPullDownRefresh() {
    // 使用mock数据
    this.setData({
      orderInfo: this.data.mockOrderInfo
    });
    this.setData({
      orderStatus: '待支付'
    });
    wx.stopPullDownRefresh();
  },
  // 分享订单
  // 分享订单
  shareOrder() {
    wx.navigateTo({
      url: `/pages/posterShare/index?orderId=${this.data.bookId}`
    })
  },

  // 加入拼单
  joinGroupOrder() {
    const that = this
    const currentOrder = this.data.orderInfo

    // 模拟加入拼单逻辑
    const newSharer = {
      userId: Date.now(),
      userName: '新用户' + Math.floor(Math.random() * 100),
      avatar: '/images/avatar' + (Math.floor(Math.random() * 3) + 1) + '.jpg',
      paidAmount: 0,
      isPaid: false
    }

    const updatedSharers = [...currentOrder.sharers, newSharer]
    const updatedOrderInfo = {
      ...currentOrder,
      sharers: updatedSharers
    }

    this.setData({
      orderInfo: updatedOrderInfo
    })

    wx.showToast({
      title: '成功加入拼单',
      icon: 'success'
    })
  },

  // 单独支付
  payIndividually() {
    wx.showModal({
      title: '支付确认',
      content: '您确定要单独支付自己的部分吗？',
      success: (res) => {
        if (res.confirm) {
          // 模拟支付逻辑
          wx.showLoading({
            title: '支付中...'
          })

          setTimeout(() => {
            wx.hideLoading()
            wx.showToast({
              title: '支付成功',
              icon: 'success'
            })

            // 更新支付状态
            const currentOrder = this.data.orderInfo
            const updatedSharers = currentOrder.sharers.map((sharer, index) => {
              if (index === 0) { // 默认第一个用户是当前用户
                return {
                  ...sharer,
                  paidAmount: currentOrder.totalPrice / currentOrder.sharers.length,
                  isPaid: true
                }
              }
              return sharer
            })

            this.setData({
              orderInfo: {
                ...currentOrder,
                sharers: updatedSharers
              }
            })
          }, 1500)
        }
      }
    })
  },
  addMore() {
    wx.navigateTo({
      url: `/pages/choose/index?id=${this.data.bookId}`,
    })
  },
  // 获取预定信息（保留原方法但使用mock数据）
  getOrderInfo() {
    this.setData({
      orderInfo: this.data.mockOrderInfo
    });
    this.setData({
      orderStatus: '待支付'
    });
  },
  goCreateOrder() {
    if (this.data.orderInfo.payStatus) {
      wx.navigateBack();
      return;
    }
    app.globalData.orderInfo = this.data.orderInfo;
    wx.navigateTo({
      url: '/pages/pay/index',
    });
  },
  async cartStepChange(e) {
    const token = wx.getStorageSync('token')
    const index = e.currentTarget.dataset.idx
    const item = this.data.getOrderInfo.items[index]
    if (e.detail < item.minBuyNumber) {
      // 删除商品
      wx.showLoading({
        title: '',
      })
      // const res = await WXAPI.shippingCarInfoRemoveItem(token, item.key)
      wx.hideLoading()
      if (res.code != 0 && res.code != 700) {
        wx.showToast({
          title: res.msg,
          icon: 'none'
        })
        return
      }
      this.getOrderInfo()
    } else {
      // 修改数量
      wx.showLoading({
        title: '',
      })
      // const res = await WXAPI.shippingCarInfoModifyNumber(token, item.key, e.detail)
      wx.hideLoading()
      if (res.code != 0) {
        wx.showToast({
          title: res.msg,
          icon: 'none'
        })
        return
      }
      this.getOrderInfo()
    }
  },
  async clearCart() {
    wx.showLoading({
      title: '',
    })
    // const res = await WXAPI.shippingCarInfoRemoveAll(wx.getStorageSync('token'))
    wx.hideLoading()
    if (res.code != 0) {
      wx.showToast({
        title: res.msg,
        icon: 'none'
      })
      return
    }
    this.getOrderInfo()
  },
})