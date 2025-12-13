const app = getApp();

Page({
  data: {
    persionNum: ['1-2人', '3-4人', '5-8人', '8人以上'],
    persionNumIndex: 0,
    showDatetimePop: false,
    formatter(type, value) {
      if (type === 'year') {
        return `${value}年`;
      } else if (type === 'month') {
        return `${value}月`;
      } else if (type === 'day') {
        return `${value}日`;
      } else if (type === 'hour') {
        return `${value}点`;
      } else if (type === 'minute') {
        return `${value}分`;
      }
      return value;
    },
    filter(type, options) {
      if (type === 'minute') {
        return options.filter((option) => option % 10 === 0);
      }
      return options;
    },
    currentDate: new Date().getTime(),
    minDate: new Date().getTime(),

    // 排队取号相关数据
    showQueuePopup: false,
    showPeoplePicker: false,
    peopleCountOptions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    queueForm: {
      name: '',
      mobile: '',
      peopleCount: '',
      remark: ''
    },
    queueInfo: {
      queueNumber: '',
      prefix: 'A',
      aheadCount: 0,
      estimatedWaitTime: 0,
      createTime: ''
    }
  },
  onLoad: function (options) {
    this.getBookDict();
  },
  onShow: function () {
    
  },
  getBookDict() {
    app.request('post', 'applet/seatType/getPageList', {
      query: {},
      page: {
        size: 999,
        current: 1,
      },
    }, (res) => {
      if (res.code == '0000') {
        this.setData({
          persionNum: res.data.records || []
        });
        return
      }
      app.toast(res.data);
    });
  },
  changePersionNum(e) {
    this.setData({
      persionNumIndex: e.currentTarget.dataset.idx
    })
  },
  async submit() {
    const { name, mobile, sendTime, persionNum, persionNumIndex, remark = '' } = this.data;
    if (!name) {
      wx.showToast({
        title: '请填写姓名',
        icon: 'none'
      })
      return
    }
    if (!mobile) {
      wx.showToast({
        title: '请填写联系电话',
        icon: 'none'
      })
      return
    }
    if (!sendTime) {
      wx.showToast({
        title: '请选择到店时间',
        icon: 'none'
      })
      return
    }
    const extJsonStr = {
      remark,
      reservationName: name,
      reservationPhone: mobile,
      reservationDate: sendTime,
      seatTypeNum: 1,
      seatTypeId: persionNum[persionNumIndex].id,
      depositPrice: persionNum[persionNumIndex].depositPrice,
    }
    app.request('post', 'applet/order/createOrder', extJsonStr, (res) => {
      if (res.code != '0000') {
        wx.showToast({
          title: res.msg,
          icon: 'none'
        })
      } else {
        app.confirm({
          content: '小王中餐厅温馨提示',
          confirmText: '去点菜',
          cancelText: '仅订座'
        }, (response) => {
          this.setData({
            name: '',
            mobile: '',
            remark: '',
            time: '',
            persionNumIndex: 0
          });
          wx.navigateTo({
            url: response.cancel ? `/pages/orderDetail/index?id=${res.data}` : `/pages/choose/index?id=${res.data}&type=1`,
          });
        });
      }
    });
  },
  showDatetimePop() {
    this.setData({
      showDatetimePop: true
    })
  },
  hideDatetimePop() {
    this.setData({
      showDatetimePop: false
    })
  },
  confirm(e) {
    this.setData({
      sendTime: e.detail,
      time: app.formatTime(e.detail)
    })
    this.hideDatetimePop()
  },

  // 排队取号相关方法
  showQueuePopup() {
    this.setData({
      showQueuePopup: true,
      // 重置表单
      queueForm: {
        name: '',
        mobile: '',
        peopleCount: '',
        remark: ''
      },
      // 重置排队信息
      queueInfo: {
        queueNumber: '',
        prefix: 'A',
        aheadCount: 0,
        estimatedWaitTime: 0,
        createTime: ''
      }
    })
  },

  onQueueClose() {
    this.setData({
      showQueuePopup: false
    })
  },

  showPeoplePicker() {
    this.setData({
      showPeoplePicker: true
    })
  },

  onPeoplePickerClose() {
    this.setData({
      showPeoplePicker: false
    })
  },

  onPeopleConfirm(e) {
    this.setData({
      'queueForm.peopleCount': e.detail.value,
      showPeoplePicker: false
    })
  },

  // 获取排队号码
  getQueueNumber() {
    const { queueForm } = this.data;

    // 验证表单
    if (!queueForm.name.trim()) {
      app.toast('请输入姓名');
      return;
    }

    if (!queueForm.mobile.trim()) {
      app.toast('请输入联系电话');
      return;
    }

    if (!/^1[3-9]\d{9}$/.test(queueForm.mobile)) {
      app.toast('请输入正确的手机号码');
      return;
    }

    if (!queueForm.peopleCount) {
      app.toast('请选择用餐人数');
      return;
    }

    app.loading('正在获取排队号码...');

    // Mock: 生成排队号码
    setTimeout(() => {
      app.closeLoading();

      // 生成随机排队号码 (100-999)
      const queueNumber = Math.floor(100 + Math.random() * 900);

      // Mock: 前面等待的桌数 (1-10)
      const aheadCount = Math.floor(1 + Math.random() * 10);

      // Mock: 预计等待时间 (每桌约10分钟)
      const estimatedWaitTime = aheadCount * 10;

      // 当前时间
      const now = new Date();
      const createTime = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;

      // 保存本地存储
      const queueData = {
        queueNumber,
        prefix: 'A',
        name: queueForm.name,
        mobile: queueForm.mobile,
        peopleCount: queueForm.peopleCount,
        remark: queueForm.remark,
        aheadCount,
        estimatedWaitTime,
        createTime,
        status: 'waiting', // waiting, called, cancelled
        createTimestamp: Date.now()
      };

      wx.setStorageSync('currentQueue', queueData);

      this.setData({
        queueInfo: {
          queueNumber,
          prefix: 'A',
          aheadCount,
          estimatedWaitTime,
          createTime
        }
      });

      // Mock: 微信服务通知提醒 (实际需要后端配合)
      wx.showModal({
        title: '温馨提示',
        content: `您已成功取号！\n号码：A${queueNumber}\n前面还有${aheadCount}桌\n预计等待${estimatedWaitTime}分钟\n\n我们会在即将到号时发送微信通知提醒您，请留意。`,
        showCancel: false,
        confirmText: '知道了'
      });

      // 模拟实时更新排队状态
      this.startQueueMonitoring(queueNumber);

    }, 1000);
  },

  // 开始排队状态监控
  startQueueMonitoring(queueNumber) {
    // 清除之前的定时器
    if (this.queueTimer) {
      clearInterval(this.queueTimer);
    }

    // 每30秒更新一次排队状态
    this.queueTimer = setInterval(() => {
      this.updateQueueStatus(queueNumber);
    }, 30000);
  },

  // 更新排队状态
  updateQueueStatus(queueNumber) {
    const currentQueue = wx.getStorageSync('currentQueue');
    if (!currentQueue || currentQueue.queueNumber !== queueNumber) {
      return;
    }

    // Mock: 随机减少前面等待的桌数 (模拟叫号)
    const random = Math.random();
    if (random < 0.3 && currentQueue.aheadCount > 0) {
      const newAheadCount = currentQueue.aheadCount - 1;
      const newEstimatedWaitTime = newAheadCount > 0 ? newAheadCount * 10 : 0;

      // 更新本地存储
      currentQueue.aheadCount = newAheadCount;
      currentQueue.estimatedWaitTime = newEstimatedWaitTime;
      wx.setStorageSync('currentQueue', currentQueue);

      // 更新界面
      this.setData({
        'queueInfo.aheadCount': newAheadCount,
        'queueInfo.estimatedWaitTime': newEstimatedWaitTime
      });

      // Mock: 即将到号提醒 (实际需要后端配合)
      if (newAheadCount <= 2) {
        wx.showModal({
          title: '即将到号提醒',
          content: `您的号码 A${queueNumber} 即将到号！\n前面还有 ${newAheadCount} 桌\n请您尽快前往餐厅准备用餐。`,
          showCancel: false,
          confirmText: '知道了'
        });
      }

      // Mock: 已到号提醒 (实际需要后端配合)
      if (newAheadCount === 0) {
        setTimeout(() => {
          wx.showModal({
            title: '已到号提醒',
            content: `您的号码 A${queueNumber} 已到号！\n请您尽快前往餐厅用餐，过时号码将作废。`,
            showCancel: false,
            confirmText: '知道了'
          });

          // 更新状态为已叫号
          currentQueue.status = 'called';
          wx.setStorageSync('currentQueue', currentQueue);
        }, 2000);
      }
    }
  },

  // 查看排队状态
  checkQueueStatus() {
    const currentQueue = wx.getStorageSync('currentQueue');
    if (!currentQueue) {
      app.toast('暂无排队信息');
      return;
    }

    // 刷新状态
    this.updateQueueStatus(currentQueue.queueNumber);

    wx.showModal({
      title: '排队状态',
      content: `号码：${currentQueue.prefix}${currentQueue.queueNumber}\n姓名：${currentQueue.name}\n人数：${currentQueue.peopleCount}人\n\n前面等待：${currentQueue.aheadCount}桌\n预计等待：${currentQueue.estimatedWaitTime}分钟\n取号时间：${currentQueue.createTime}\n\n状态：${currentQueue.status === 'waiting' ? '排队中' : currentQueue.status === 'called' ? '已叫号' : '已取消'}`,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 取消排队
  cancelQueue() {
    const currentQueue = wx.getStorageSync('currentQueue');
    if (!currentQueue) {
      app.toast('暂无排队信息');
      return;
    }

    app.confirm({
      title: '确认取消',
      content: `您确定要取消排队吗？\n号码：${currentQueue.prefix}${currentQueue.queueNumber}`,
      confirmText: '确认取消',
      cancelText: '再想想'
    }, (res) => {
      if (res.confirm) {
        // 更新本地存储
        currentQueue.status = 'cancelled';
        wx.setStorageSync('currentQueue', currentQueue);

        // 清除定时器
        if (this.queueTimer) {
          clearInterval(this.queueTimer);
          this.queueTimer = null;
        }

        app.toast('已取消排队');
        this.onQueueClose();
      }
    });
  },

  onUnload() {
    // 页面卸载时清除定时器
    if (this.queueTimer) {
      clearInterval(this.queueTimer);
      this.queueTimer = null;
    }
  },

  onHide() {
    // 页面隐藏时清除定时器
    if (this.queueTimer) {
      clearInterval(this.queueTimer);
      this.queueTimer = null;
    }
  },

  onShow() {
    // 页面显示时恢复定时器
    const currentQueue = wx.getStorageSync('currentQueue');
    if (currentQueue && currentQueue.status === 'waiting') {
      this.startQueueMonitoring(currentQueue.queueNumber);
    }
  }
})