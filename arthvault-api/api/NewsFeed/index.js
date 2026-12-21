const { notRecovered } = require("../../exports/NotRecovered");

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (this was an inner helper of a lost function; `screenName` came from that
   enclosing scope, which was not recovered)
function filter(d) {
                var res = null
                if (d && typeof d === 'object') {
                    try {
                        for (let k of d) {
                            if (k && typeof k == 'object') {
                                if (k.screen_name === screenName) {
                                    res = k;
                                    break;
                                }
                            }
                        }
                    } catch (e) { }
                }

                if (!res) {
                    if (!Array.isArray(d)) {
                        if (d.screen_name === screenName) {
                            res = d
                        }
                    }
                }
                return res
            }
*/
function filter(d) { notRecovered("filter"); }
