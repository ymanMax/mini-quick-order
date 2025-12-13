const app = getApp()

Page({
  data: {
    kindList: [],
    orderList: [],
    queueList: [],
    activeIndex: 0,
  },
  onLoad: function (options) {
    this.categories();
  },
  onShow: function () {
    this.categories();
  },
  // 取消订单
  cancelOrder(e) {
    const { arg } = e.currentTarget.dataset;
    app.confirm({ content: '确认取消该笔订单？' }, (res) => {
      if (res.cancel) return;
      app.request('post', 'applet/order/cancelOrder', {
        id: arg.id
      }, (res) => {
        if (res.code == '0000') {
          this.getOrderList();
          return;
        }
        app.toast(res.data);
      });
    });
  },
  // 获取分类
  categories() {
    app.request('get', 'applet/user/getDictByCode/reservation_status', {
      query: {},
      page: {
        size: 999,
        current: 1,
      },
    }, (res) => {
      if (res.code == '0000') {
        this.setData({
          kindList: res.data || [],
        });
        wx.setStorageSync('orderStatusDict', res.data);
        this.getOrderList();
        return;
      }
      app.toast(res.data);
    });
  },
  onChange(e) {
    const { index } = e.detail;
    this.setData({
      activeIndex: index,
    });

    if (index < this.data.kindList.length) {
      // 切换到普通订单
      this.getOrderList();
    } else {
      // 切换到排队订单
      this.getQueueList();
    }
  },
  toDetail(e) {
    wx.navigateTo({
      url: '/pages/orderDetail/index?id=' + e.currentTarget.dataset.arg.id,
    });
  },
  getOrderList() {
    const { kindList, activeIndex } = this.data;
    app.request('post', 'applet/order/getPageList', {
      query: {
        reservationStatus: kindList[activeIndex].dictValue,
      },
      page: {
        size: 999,
        current: 1,
      },
    }, (res) => {
      if (res.code == '0000') {
        const tempArr = res.data.records || [];
        tempArr.forEach((item) => {
          item.reservationDate && (item.orderTm = app.formatTime(item.reservationDate));
        });
        this.setData({
          orderList: tempArr,
        });
        return;
      }
      app.toast(res.data);
    });
  },

  // 获取排队订单列表
  getQueueList() {
    // Mock: 从本地存储获取排队订单
    const currentQueue = wx.getStorageSync('currentQueue');
    const queueList = [];

    if (currentQueue) {
      // Mock: 模拟多个排队订单（实际应该从服务器获取）
      const mockQueues = [
        {
          ...currentQueue,
          id: 'queue_' + Date.now()
        }
      ];

      // 添加一些历史排队记录
      const historicalQueues = wx.getStorageSync('historicalQueues') || [];
      mockQueues.push(...historicalQueues);

      this.setData({
        queueList: mockQueues
      });
    } else {
      this.setData({
        queueList: []
      });
    }
  },

  // 查看排队订单详情
  toQueueDetail(e) {
    const { arg } = e.currentTarget.dataset;
    wx.setStorageSync('currentQueueDetail', arg);
    wx.showModal({
      title: '排队详情',
      content: `排队号：${arg.prefix}${arg.queueNumber}\n姓名：${arg.name}\n联系电话：${arg.mobile}\n用餐人数：${arg.peopleCount}人\n\n取号时间：${arg.createTime}\n前面等待：${arg.aheadCount || 0}桌\n预计等待：${arg.estimatedWaitTime || 0}分钟\n\n状态：${arg.status === 'waiting' ? '排队中' : arg.status === 'called' ? '已叫号' : '已取消'}\n\n备注：${arg.remark || '无'}`,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 取消排队订单
  cancelQueueOrder(e) {
    const { arg } = e.currentTarget.dataset;
    app.confirm({
      title: '确认取消排队',
      content: `您确定要取消排队吗？\n排队号：${arg.prefix}${arg.queueNumber}`,
      confirmText: '确认取消',
      cancelText: '再想想'
    }, (res) => {
      if (res.confirm) {
        // 更新本地存储
        const currentQueue = wx.getStorageSync('currentQueue');
        if (currentQueue && currentQueue.queueNumber === arg.queueNumber) {
          currentQueue.status = 'cancelled';
          wx.setStorageSync('currentQueue', currentQueue);
        }

        // 更新历史记录
        const historicalQueues = wx.getStorageSync('historicalQueues') || [];
        const queueIndex = historicalQueues.findIndex(item => item.queueNumber === arg.queueNumber);
        if (queueIndex > -1) {
          historicalQueues[queueIndex].status = 'cancelled';
          wx.setStorageSync('historicalQueues', historicalQueues);
        }

        // 刷新列表
        this.getQueueList();
        app.toast('已取消排队');
      }
    });
  },

  // 查看排队状态
  checkQueueOrderStatus(e) {
    const { arg } = e.currentTarget.dataset;
    // Mock: 模拟刷新排队状态
    const updatedQueue = {
      ...arg,
      // 随机减少前面等待的桌数
      aheadCount: arg.aheadCount > 0 ? Math.max(0, arg.aheadCount - Math.floor(Math.random() * 2)) : 0,
      estimatedWaitTime: arg.aheadCount > 0 ? arg.aheadCount * 10 : 0
    };

    // 更新本地存储
    const currentQueue = wx.getStorageSync('currentQueue');
    if (currentQueue && currentQueue.queueNumber === updatedQueue.queueNumber) {
      wx.setStorageSync('currentQueue', updatedQueue);
    }

    // 更新历史记录
    const historicalQueues = wx.getStorageSync('historicalQueues') || [];
    const queueIndex = historicalQueues.findIndex(item => item.queueNumber === updatedQueue.queueNumber);
    if (queueIndex > -1) {
      historicalQueues[queueIndex] = updatedQueue;
      wx.setStorageSync('historicalQueues', historicalQueues);
    }

    // 刷新列表
    this.getQueueList();

    wx.showModal({
      title: '排队状态',
      content: `排队号：${updatedQueue.prefix}${updatedQueue.queueNumber}\n前面还有 ${updatedQueue.aheadCount} 桌\n预计等待 ${updatedQueue.estimatedWaitTime} 分钟\n\n状态：${updatedQueue.status === 'waiting' ? '排队中' : updatedQueue.status === 'called' ? '已叫号' : '已取消'}`,
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 页面显示时刷新数据
  onShow() {
    this.categories();
  },
})