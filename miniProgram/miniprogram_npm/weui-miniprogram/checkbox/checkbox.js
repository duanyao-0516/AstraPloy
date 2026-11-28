module.exports = require("../_commons/0.js")([{
        ids: [6], modules: {
            193: function (e, t) { Component({
                options: {
                    multipleSlots: !0
                }, properties: {
                    multi: {
                        type: Boolean, value: !0
                    }, checked: {
                        type: Boolean, value: !1
                    }, value: {
                        type: String, value: ""
                    }, label: {
                        type: String, value: "label"
                    }, extClass: {
                        type: String, value: ""
                    }, disabled: {
                        type: Boolean, value: !1
                    }
                }, data: {}, relations: {
                    "../checkbox-group/checkbox-group": {
                        type: "ancestor", linked: function (e) { this.data.group = e; }, unlinked: function () { this.data.group = null; }
                    }
                }, methods: {
                    setMulti: function (e) { this.setData({
                        multi: e
                    }); }, setOuterClass: function (e) { this.setData({
                        outerClass: e
                    }); }, checkedChange: function () { if (!this.data.disabled) {
                        if (this.data.multi) {
                            var e = !this.data.checked;
                            this.setData({
                                checked: e
                            }), this.data.group && this.data.group.checkedChange(e, this);
                        }
                        else {
                            var t = this.data.checked;
                            if (t)
                                return;
                            this.setData({
                                checked: !0
                            }), this.data.group && this.data.group.checkedChange(t, this);
                        }
                        this.triggerEvent("change", {
                            value: this.data.value, checked: this.data.checked
                        });
                    } }
                }
            }); }, 21: function (e, t, a) { e.exports = a(193); }
        }, entries: [[21, 0]]
    }]);
