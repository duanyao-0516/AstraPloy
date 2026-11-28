"use strict";
Component({
    options: {
        virtualHost: !0
    }, properties: {
        span: {
            type: Number, value: 24
        }, width: {
            type: String, value: ""
        }, height: {
            type: String, value: "auto"
        }, size: {
            type: Number, value: 24
        }, color: {
            type: String, value: "#333"
        }, bold: {
            type: Boolean, value: !1
        }, backgroundColor: {
            type: String, value: "transparent"
        }, borderWidth: {
            type: String, value: "1rpx"
        }, borderColor: {
            type: String, value: "#EAEEF5"
        }, borderRight: {
            type: Boolean, value: !0
        }, borderBottom: {
            type: Boolean, value: !1
        }, borderLeft: {
            type: Boolean, value: !1
        }, ellipsis: {
            type: Boolean, value: !1
        }, padding: {
            type: String, value: "12rpx"
        }, alignItems: {
            type: String, value: "left"
        }, textAlign: {
            type: String, value: "left"
        }, shrink: {
            type: Boolean, value: !0
        }, flexGrow: {
            type: Boolean, value: !1
        }, top: {
            type: Boolean, value: !1
        }, hidden: {
            type: Boolean, value: !1
        }, index: {
            type: Number, value: 0
        }, keys: {
            type: String, value: ""
        }
    }, methods: {
        handleClick: function () { this.triggerEvent("click", {
            index: this.data.index, key: this.data.keys
        }); }
    }
});
