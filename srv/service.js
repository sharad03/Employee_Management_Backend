const cds = require('@sap/cds');

class EMPService extends cds.ApplicationService {

    async init() {

        const { employee, qualifications } = this.entities
        // Check validations and Insert data into the required table
        this.on('uploadData', async (req) => {
            debugger
            const MainData = req.data.csv;
            const MainResponse = [];
console.log(MainData);
            const rows = MainData.split('\n');
            const headers = rows[0].split(',').map(h => h.trim());
            for (let i = 1; i < rows.length; i++) {
                const row = rows[i].trim();
                if (!row) {
                    continue;
                }

                const values = row.split(',').map(h => h.trim());
                const Data = Object.fromEntries(headers.map((h, index) => [h, values[index]]));

                const result = { EMPLOYEE_ID: Data.EMPLOYEE_ID };


                if (!Data.EMPLOYEE_ID) {
                    result.logged = 'False';
                    result.error = "Employee ID cannot be empty";
                    MainResponse.push(result);
                    continue;
                }
                if (!['1', '2', '3'].includes(Data.EMPLOYEE_STATUS_ID)) {
                    result.logged = 'False';
                    result.error = 'Invalid Status ID (Allowed values are 1,2,3)';
                    MainResponse.push(result);
                    continue;
                }
                if (!Data.DEGREE || Data.DEGREE.trim() === '') {
                    result.logged = 'False';
                    result.error = 'Degree cannot be empty';
                    MainResponse.push(result);
                    continue;
                }
                let existing = await SELECT.one.from(employee).where({ EMPLOYEE_ID: Data.EMPLOYEE_ID })
                if (existing) {
                    if (Data.EMPLOYEE_STATUS_ID != existing.EMPLOYEE_STATUS_ID_EMP_STATUS_ID) {
                        const now = new Date();
                        Data.STATUS_CHANGED_DATE = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    }
                    else {
                        Data.STATUS_CHANGED_DATE = existing.STATUS_CHANGED_DATE;
                    }
                }
                try {
                    await UPSERT.into(employee).entries({
                        EMPLOYEE_ID: Data.EMPLOYEE_ID,
                        FIRST_NAME: Data.FIRST_NAME,
                        LAST_NAME: Data.LAST_NAME,
                        EMAIL: Data.EMAIL,
                        DATE_OF_BIRTH: new Date(Data.DATE_OF_BIRTH),
                        EMP_STATUS_ID: { EMP_STATUS_ID: Data.EMPLOYEE_STATUS_ID },
                        STATUS_CHANGED_DATE: new Date(Data.STATUS_CHANGED_DATE),
                    });
                    let existing = await SELECT.one.from(qualifications).where({ EMPLOYEE_ID: Data.EMPLOYEE_ID });

                    const qualificationsData = {
                        EMPLOYEE_ID: { EMPLOYEE_ID: Data.EMPLOYEE_ID },
                        DEGREE: Data.DEGREE,
                        UNIVERSITY: Data.UNIVERSITY,
                        GRADUATION_YEAR: Data.GRADUATION_YEAR,
                        QUALIFICATION_ID: existing?.QUALIFICATION_ID || cds.utils.uuid()
                    };
                    await UPSERT.into(qualifications).entries(qualificationsData);

                    result.logged = 'True';
                    result.error = 'No Error';

                }
                catch (err) {
                    result.logged = 'False';
                    result.error = err.message;
                }
                MainResponse.push(result);

            }
            return MainResponse;
        });


        // Deletes the data on the basis on given condition
        this.on("oldEmployeeCleanUp", async () => {
            let oneWeekAgo = new Date();
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            console.log(oneWeekAgo)
            oneWeekAgo= new Date(oneWeekAgo.toISOString().split('T')[0])
            console.log("new date",oneWeekAgo);
            
            const result = {};
            const response = [];
            let EMPdele;
            let EMP = await SELECT.from(employee).columns('EMPLOYEE_ID').where({STATUS_CHANGED_DATE:{'<':oneWeekAgo}, EMP_STATUS_ID_EMP_STATUS_ID:"3"})
            for(var i=0;i<EMP.length;i++)
            {
                 EMPdele = await DELETE.from(employee).where({EMPLOYEE_ID:EMP[i].EMPLOYEE_ID});
                let QUAdele=await DELETE.from(qualifications).where({EMPLOYEE_ID:EMP[i].EMPLOYEE_ID});
            }
            if (EMPdele) {
                result.Deleted = "Yes";
            }
            else{
                result.Deleted = "No";
            }
            response.push(result);
            return response;
        });

        return super.init();

    }


}

module.exports = EMPService