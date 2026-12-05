require("dotenv").config();const models=require("../../models/sql");
(async()=>{try{await models.sequelize.authenticate();await models.sequelize.sync();console.log("Sequelize байланысы және модельдер дайын")}catch(e){console.error("Sequelize қолжетімсіз:",e.message);process.exitCode=1}finally{await models.sequelize.close()}})();
