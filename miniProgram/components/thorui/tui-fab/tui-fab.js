"use strict";
Component({
    properties: {
        left: {
            type: Number, value: 0
        }, right: {
            type: Number, value: 80
        }, bottom: {
            type: Number, value: 100
        }, width: {
            type: Number, value: 108
        }, height: {
            type: Number, value: 108
        }, radius: {
            type: String, value: "50%"
        }, custom: {
            type: Boolean, value: !1
        }, bgColor: {
            type: String, value: "#5677fc"
        }, color: {
            type: String, value: "#fff"
        }, btnList: {
            type: Array, value: []
        }, maskClosable: {
            type: Boolean, value: !1
        }
    }, data: {
        isOpen: !1, hidden: !0, timer: null
    }, lifetimes: {
        detached: function () { clearTimeout(this.data.timer), this.setData({
            timer: null
        }); }
    }, methods: {
        stop: function () { }, handleClick: function (t) { var e = this, a = t.currentTarget.dataset.index; this.setData({
            hidden: !1
        }), clearTimeout(this.data.timer), -1 == a && this.data.btnList.length ? this.setData({
            isOpen: !this.data.isOpen
        }) : (this.triggerEvent("click", {
            index: Number(a)
        }), this.setData({
            isOpen: !1
        })), this.data.isOpen || this.setData({
            timer: setTimeout((function () { e.setData({
                hidden: !0
            }); }), 200)
        }); }, handleClickCancel: function () { this.data.maskClosable && this.setData({
            isOpen: !1
        }); }
    }
});
