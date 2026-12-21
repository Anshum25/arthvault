const moment = require('moment');
const Axios = require('axios');
const { parseString } = require('xml2js');

function ReadMetaData($, property) {
  property = (Array.isArray(property) && property) || [
    "og:url",
    "og:title",
    "og:image",
    "og:description",
    "og:video:tag",
    "twitter:title",
    "twitter:description",
    "twitter:image",
  ]; //['og:url','og:title','og:image','og:description','og:video:tag']
  let res = {};
  $("meta[property],meta[name]").each((i, e) => {
    let $e = $(e),
      p = $e.attr("property") || $e.attr("name"),
      c = $e.attr("content");
    if (property.includes(p)) {
      if (res.hasOwnProperty(p)) {
        if (Array.isArray(res[p])) res[p].push(c);
        else res[p] = [res[p], c];
      } else {
        res[p] = c;
      }
    }
  });
  // console.log(res);
  return res;
}

async function GetGoogleFeeds(symbols) {
  let feeds = [];
  const promises = symbols.map(async (s) => {
    const data = await GetFeed(s);
    if (data && Array.isArray(data)) {
      feeds.push(...data);
    } else {
      feeds.push({});
    }
  });

  await Promise.all(promises);

  feeds = feeds.sort((f1, f2) => {
    let time1 = moment(f1.pubDate).valueOf();
    let time2 = moment(f2.pubDate).valueOf();
    return time2 - time1;
  });

  feeds = [...new Map(feeds.map((item) => [item["title"], item])).values()];

  return feeds;
}

function FormatNewsObject(data) {
  let new_obj = {};
  for (const [key, value] of Object.entries(data)) {
    if(Array.isArray(value)){
        new_obj[key] = value[0];
    }
  }
  return new_obj;
}

async function GetFeed(symbol) {
  return new Promise((resolve, reject) => {
    Axios(
      `https://news.google.com/rss/search?q=${symbol}&hl=en-IN&gl=IN&ceid=IN%3Aen`
    )
      .then((d) => {
        parseString(d.data, { trim: true }, (err, result) => {
          const data = result.rss.channel[0]["item"];
          const new_data = data.map((d) => {
            return FormatNewsObject(d);
          });

          resolve(new_data);

        });
      })
      .catch((e) => {
        resolve(null);
      });
  });
}
