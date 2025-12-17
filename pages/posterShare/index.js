// pages/posterShare/index.js
Page({
  data: {
    canvasWidth: 375,
    canvasHeight: 667,
    posterImage: '',
    qrCodeImage: '',
    loading: true,
    orderInfo: {},
    // mock订单数据
    mockOrderInfo: {
      orderNo: '202412180001',
      reservationName: '张三',
      reservationPhone: '13800138000',
      reservationDate: '2024-12-18 18:30:00',
      orderTm: '2024-12-18 18:30',
      remark: '不要辣',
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
      ]
    }
  },

  onLoad: function (options) {
    const { orderId } = options;
    // 使用mock数据
    this.setData({
      orderInfo: this.data.mockOrderInfo
    });
  },

  onReady: function () {
    // 页面初次渲染完成，初始化画布
    this.initCanvas()
  },

  // 初始化画布
  initCanvas: function () {
    const that = this
    const query = wx.createSelectorQuery().in(this)
    query.select('.poster-canvas')
      .fields({
        node: true,
        size: true
      })
      .exec((res) => {
        if (!res || res.length === 0 || !res[0]) {
          wx.showToast({
            title: '无法找到画布元素',
            icon: 'none'
          })
          return
        }
        const canvas = res[0].node
        if (!canvas) {
          wx.showToast({
            title: '无法获取画布节点',
            icon: 'none'
          })
          return
        }

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          wx.showToast({
            title: '无法获取画布上下文',
            icon: 'none'
          })
          return
        }

        // 设置画布大小
        const dpr = wx.getSystemInfoSync().pixelRatio
        canvas.width = res[0].width * dpr
        canvas.height = res[0].height * dpr
        ctx.scale(dpr, dpr)

        // 绘制背景图片
        that.drawBackgroundImage(canvas, ctx)
      })
  },

  // 绘制背景图片
  drawBackgroundImage: function (canvas, ctx) {
    const that = this

    // 绘制白色背景
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, this.data.canvasWidth, this.data.canvasHeight)

    // 绘制标题
    ctx.fillStyle = '#333333'
    ctx.font = 'bold 24px PingFang SC'
    ctx.textAlign = 'center'
    ctx.fillText('订单分享', this.data.canvasWidth / 2, 40)

    // 绘制餐厅信息
    const restaurant = this.data.orderInfo.restaurantInfo
    if (restaurant) {
      ctx.fillStyle = '#1989fa'
      ctx.font = 'bold 20px PingFang SC'
      ctx.textAlign = 'left'
      ctx.fillText(restaurant.name, 30, 80)

      ctx.fillStyle = '#666666'
      ctx.font = '14px PingFang SC'
      ctx.fillText(restaurant.address, 30, 105)
      ctx.fillText('电话: ' + restaurant.phone, 30, 130)
    }

    // 绘制订单信息
    ctx.fillStyle = '#333333'
    ctx.font = 'bold 16px PingFang SC'
    ctx.fillText('订单信息', 30, 170)

    ctx.fillStyle = '#666666'
    ctx.font = '14px PingFang SC'
    ctx.fillText('订单编号: ' + this.data.orderInfo.orderNo, 30, 195)
    ctx.fillText('预约时间: ' + this.data.orderInfo.orderTm, 30, 220)
    ctx.fillText('预订人: ' + this.data.orderInfo.reservationName, 30, 245)

    // 绘制菜品信息
    ctx.fillStyle = '#333333'
    ctx.font = 'bold 16px PingFang SC'
    ctx.fillText('点餐菜品', 30, 285)

    const dishes = this.data.orderInfo.orderDishesModels || []
    let yPos = 310
    dishes.forEach((dish, index) => {
      if (index >= 5) return // 最多显示5个菜品

      ctx.fillStyle = '#666666'
      ctx.font = '14px PingFang SC'
      const dishText = `${dish.dishesModel.name} x${dish.dishesNum} ￥${dish.dishesPrice.toFixed(2)}`
      ctx.fillText(dishText, 30, yPos)
      yPos += 25
    })

    // 绘制订单金额
    ctx.fillStyle = '#e64340'
    ctx.font = 'bold 20px PingFang SC'
    const totalText = `订单总额: ￥${this.data.orderInfo.totalPrice.toFixed(2)}`
    ctx.fillText(totalText, 30, yPos + 30)

    // 绘制二维码
    that.drawQRCode(canvas, ctx)
  },

  // 绘制二维码
  drawQRCode: function (canvas, ctx) {
    const that = this
    const qrCodeSize = 120
    const qrCodeX = (this.data.canvasWidth - qrCodeSize) / 2
    const qrCodeY = this.data.canvasHeight - qrCodeSize - 20

    // 生成二维码（包含订单信息）
    wx.request({
      url: 'https://api.qrserver.com/v1/create-qr-code/',
      data: {
        size: '120x120',
        data: `https://ludanzuixiafan.com/orderDetail?orderId=${that.data.orderInfo.orderNo}`
      },
      responseType: 'arraybuffer',
      success: (res) => {
        const qrCodeImage = canvas.createImage()
        qrCodeImage.src = 'data:image/png;base64,' + wx.arrayBufferToBase64(res.data)
        qrCodeImage.onload = function () {
          // 绘制二维码背景
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(qrCodeX - 10, qrCodeY - 10, qrCodeSize + 20, qrCodeSize + 20)

          // 绘制二维码
          ctx.drawImage(qrCodeImage, qrCodeX, qrCodeY, qrCodeSize, qrCodeSize)

          // 保存海报图片
          that.savePosterImage(canvas)
        }
        qrCodeImage.onerror = function () {
          console.error('二维码图片加载失败')
          wx.showToast({
            title: '二维码图片加载失败',
            icon: 'none'
          })
          that.setData({
            loading: false
          })
        }
      },
      fail: (err) => {
        console.error('生成二维码失败:', err)
        wx.showToast({
          title: '生成二维码失败',
          icon: 'none'
        })
        that.setData({
          loading: false
        })
      }
    })
  },

  // 保存海报图片
  savePosterImage: function (canvas) {
    const that = this
    wx.canvasToTempFilePath({
      canvas: canvas,
      success: (res) => {
        that.setData({
          posterImage: res.tempFilePath,
          loading: false
        })
      },
      fail: (err) => {
        console.error('保存海报图片失败:', err)
        wx.showToast({
          title: '保存海报图片失败',
          icon: 'none'
        })
        that.setData({
          loading: false
        })
      }
    })
  },

  // 保存海报到相册
  savePoster: function () {
    if (!this.data.posterImage) {
      wx.showToast({
        title: '海报正在生成中...',
        icon: 'none'
      })
      return
    }

    wx.saveImageToPhotosAlbum({
      filePath: this.data.posterImage,
      success: () => {
        wx.showToast({
          title: '保存成功',
          icon: 'success'
        })
      },
      fail: (err) => {
        console.error('保存海报失败:', err)
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        })
        // 如果用户拒绝授权，引导用户打开设置
        if (err.errMsg.includes('auth deny')) {
          wx.openSetting({
            success: (res) => {
              if (res.authSetting['scope.writePhotosAlbum']) {
                this.savePoster()
              }
            }
          })
        }
      }
    })
  },

  // 分享海报给朋友
  onShareAppMessage: function () {
    const orderInfo = this.data.orderInfo

    return {
      title: `${orderInfo.restaurantInfo.name} 订单分享`,
      path: `/pages/orderDetail/index?id=${orderInfo.orderNo}`,
      imageUrl: this.data.posterImage || ''
    }
  },

  // 分享到朋友圈
  onShareTimeline: function () {
    const orderInfo = this.data.orderInfo

    return {
      title: `${orderInfo.restaurantInfo.name} 订单分享 - 总额￥${orderInfo.totalPrice.toFixed(2)}`,
      imageUrl: this.data.posterImage || '/images/share-cover.jpg',
      query: `id=${orderInfo.orderNo}`
    }
  }
})