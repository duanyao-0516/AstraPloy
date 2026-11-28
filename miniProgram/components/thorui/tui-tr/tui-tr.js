"use strict";
Component({
    options: {
        virtualHost: !0
    }, properties: {
        backgroundColor: {
            type: String, value: "#fff"
        }, borderWidth: {
            type: String, value: "1rpx"
        }, borderColor: {
            type: String, value: "#EAEEF5"
        }, borderLeft: {
            type: Boolean, value: !1
        }, borderTop: {
            type: Boolean, value: !1
        }, flexWrap: {
            type: Boolean, value: !1
        }, fixed: {
            type: Boolean, value: !1
        }, left: {
            type: String, value: "0"
        }, right: {
            type: String, value: "0"
        }, top: {
            type: String, value: "0"
        }, marginTop: {
            type: String, value: "0"
        }, index: {
            type: Number, value: 0
        }, params: {
            type: String, value: ""
        }
    }, methods: {
        handleClick: function () { this.triggerEvent("click", {
            index: this.data.index, params: this.data.params
        }); }
    }
});
