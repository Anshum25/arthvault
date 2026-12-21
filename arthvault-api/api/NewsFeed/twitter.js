const { notRecovered } = require("../../exports/NotRecovered");

// Lost helpers (not defined anywhere in the recovered code).
function validateHashTagsAndUsers(text) { notRecovered("validateHashTagsAndUsers"); }
function TwitterGetUser(v) { notRecovered("TwitterGetUser"); }
function createTwitterData(d) { notRecovered("createTwitterData"); }

function cr(v) {
                        try {
                            let { created_at, id, id_str, text, entities, retweet_count, favorite_count, favorited, retweeted } = v || {}
                            return {
                                id: id,
                                id_str: id_str,
                                text: validateHashTagsAndUsers(text),
                                created_at: created_at,
                                entities: entities,
                                retweet_count: retweet_count,
                                favorite_count: favorite_count,
                                favorited: favorited,
                                retweeted: retweeted,
                                user: TwitterGetUser(v)
                            }
                        } catch (e) { }
                    }

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (the Twitter client `TwitterConfig` and its credentials were lost in recovery)
function TwitterHashTags(symbol,ResultType,length=1) {
  return new Promise((resolve, reject) => {
    try {
      const GET = (type = 'mixed') => {
        const TYPES = ['popular','recent'];
        const request = type =>new Promise((res,rej)=>{
          TwitterConfig.get('/search/tweets', {
            q: '#'+symbol,
            count: length,
            result_type:type// "latest" 
          }).then(d=>res(d.data)).catch(rej)
        })
    
        return new Promise((res,rej)=>{
          var reload = null , data = null
    
          const re = d=>{
            if(typeof d=='object' && !Array.isArray(d)){
              let s =  d.statuses;
              if(!s || !Array.isArray(s)){
                reload = true
              }else{
                if(s.length < length){
                  data = data && Array.isArray(data) ? [data,...s] : s
                  reload = true
                }else{
                  data = s;
                  reload = null
                  res(data)
                }
              }
            }else rej(d)
          }
    
          request(type).then(d=>{
            re(d);
            if(reload){
              let nType = null
              for(let e of TYPES){if(e!=type){nType = e;break;}}
              request(nType).then(d=>{re(d)}).catch(rej)
            }
          }).catch((err) => { })
         })
      }
      GET(ResultType||'recent').then(d=>{
        d = createTwitterData(d);
        resolve(d)
      })
    }
    catch (error) {
      console.log('error')
      resolve({})
    }
})  
   
}
*/
function TwitterHashTags(symbol, ResultType, length = 1) { notRecovered("TwitterHashTags"); }

async function GetTwitterFeeds() {

  let tweets = [];
  const hastags = ['CNBCTV18', 'Moneycontrol', 'ETNOW'];
  const promises = hastags.map(async (h) => {
    TwitterHashTags(h, 'recent', 10).then((data) => {
      tweets.push(...data.reverse());
    }).catch((error) => {
      console.log('ERR')
    })
  });

  await Promise.all(promises);

  // tweets = tweets.sort((t1, t2) => {
  //   let time1 = moment(new Date(t1.created_at)).valueOf();
  //   let time2 = moment(new Date(t2.created_at)).valueOf();
  //   return time2 - time1;
  // })

  return { data: tweets };
}

/* RECOVERED FRAGMENT (incomplete, kept for rebuilding):
   (the Twitter client `TwitterConfig` and its credentials were lost in recovery)
function TwitterUserFetch(userScreenName='') {
    return new Promise((resolve,rej)=>{
          if(userScreenName){
            TwitterConfig.get('/users/show', {
              screen_name: "@"+userScreenName,
          }).then(d=>resolve(d.data)).catch(rej)
        }else rej('userScreenName not found')
    })
}
*/
function TwitterUserFetch(userScreenName = '') { notRecovered("TwitterUserFetch"); }
