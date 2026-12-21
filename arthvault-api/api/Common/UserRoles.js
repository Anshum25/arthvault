const { conn } = require("../../connection/index");

function GetUserRoles(){
    return new Promise((resolve,reject)=>{
        const sql = 'SELECT * FROM swiftfolios_roles';
        conn.query(sql,(err,result)=>{
            if(!err && result.length > 0){
                let data = JSON.parse(JSON.stringify(result));
                data = data.map((d)=>{
                    return {
                        ...d,
                        role_access: d['role_access'].split('|').map((r)=>{return r.trim()})
                    }
                });
                resolve(data)
            }
            else{
                resolve([]);
            }
        });
    });
}

async function GetRoleInfoFromTitle(title){
    const roles = await GetUserRoles();
    const role = roles.find((r)=>{
        return r.role_title === title;
    });

    if(!role){
        return false;
    }

    return role;
}

async function GetRoleInfoFromCode(code){
    const roles = await GetUserRoles();
    const role = roles.find((r)=>{
        return r.role_code === code;
    });


    if(!role){
        return false;
    }

    return role;
}

module.exports = {GetUserRoles,GetRoleInfoFromTitle,GetRoleInfoFromCode};
