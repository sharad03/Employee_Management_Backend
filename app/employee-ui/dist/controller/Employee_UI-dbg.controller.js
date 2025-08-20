// const { APP_TID_HEADER } = require("@sap/xssec/types/util/constants");
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/export/Spreadsheet",
    "sap/m/MessageToast"
], (Controller, Filter, FilterOperator, Spreadsheet, MessageToast) => {
    "use strict";

    return Controller.extend("employeeui.controller.Employee_UI", {
        onInit() { },

        handleFilter() {
            this.byId("filterPanel").setVisible(true);
        },

        handleReset() {
            const MainView = this.getView();
            const FilterFields = ["fEmpId", "fFirstName", "fLastName", "fDOB", "fEmail", "fStatusName", "fStatus", "fDegree", "fUniversity", "fGradYear"];

            FilterFields.forEach(id => {
                const MaintControl = MainView.byId(id);
                if (MaintControl) {
                    MaintControl.setValue("");
                }
            });

            const MainTable = this.byId("EmpTable");
            if (MainTable) {
                MainTable.getBinding("items").filter([], "Application");
            }
            this.byId("filterPanel").setVisible(false);
            sap.m.MessageToast.show("All filters have been Cleared");
        },

        /**
     * Gathers search criteria from various input fields in the view and applies them
     * as filters to the "EmpTable" table binding.  
     * Constructs filters for fields such as employee ID, first name, last name, etc.,
     * using 'Contains' for text inputs and exact match ('EQ') for dates like date of birth
     * and status change date. Once filters are constructed, it hides the filter panel
     * and applies the filters to refresh the table's displayed data.
     */
        handleSearch() {
            const MainTable = this.byId("EmpTable");
            const MainBinding = MainTable.getBinding("items");
            const MainView = this.getView();

            let MainFilters = [];

            const getFieldValue = (fieldId) => MainView.byId(fieldId).getValue().trim();

            const TableFields = [
                {
                    id: "fEmpId", path: "EMPLOYEE_ID"
                },
                {
                    id: "fFirstName", path: "FIRST_NAME"
                },
                {
                    id: "fLastName", path: "LAST_NAME"
                },
                {
                    id: "fEmail", path: "EMAIL"
                },
                {
                    id: "fStatusName", path: "EMP_STATUS_NAME"
                },
                {
                    id: "fDegree", path: "DEGREE"
                },
                {
                    id: "fUniversity", path: "UNIVERSITY"
                },
                {
                    id: "fGradYear", path: "GRADUATION_YEAR"
                }
            ];

            TableFields.map(field => {
                const val = getFieldValue(field.id);
                if (val) {
                     MainFilters.push(new Filter(
                        {
                            path:field.path,
                            operator:FilterOperator.Contains,
                            value1:val,
                            caseSensitive:false
                        }
                    ));
                }
            });

            const ItemDOB = getFieldValue("fDOB");
            if (ItemDOB) {
                MainFilters.push(new sap.ui.model.Filter(
                    "DATE_OF_BIRTH", sap.ui.model.FilterOperator.EQ, ItemDOB
                ));
            }

            const ItemSCD = getFieldValue("fStatus");
            if (ItemSCD) {
                MainFilters.push(new sap.ui.model.Filter(
                    "STATUS_CHANGED_DATE", sap.ui.model.FilterOperator.EQ, ItemSCD
                ));
            }

            //Hide the filter panel
            this.byId("filterPanel").setVisible(false);

            //Apply the filters to the table binding
            MainBinding.filter(MainFilters, "Application");
        },

        /**
         

      * Exports the current employee data displayed in the table to an Excel file.
      * This method retrieves all row contexts from the "EmpTable" binding, transforms the
      * `statusName` property into a numeric `EMP_STATUS_NAME` code, and constructs a
      * spreadsheet with defined columns. It then triggers download of an `.xlsx` file
      * named "EmployeeDetails.xlsx" and ensures cleanup of the spreadsheet instance after build.
      */
        ExportEmployeeData() {
            //Get reference to thr table and its binding 
            const MainTable = this.byId("EmpTable");
            const MainModel = MainTable.getBinding("items");

            //Extract data from the table's binding context
            const MainData = MainModel.getContexts().map(function (Context) {
                const MainObj = Context.getObject();

                //Map status name to status ID
                const statusMap = {
                    "Active": "1",
                    "On_Notice": "2",
                    "Inactive": "3"
                };

                //Default to empty string if status not found
                MainObj.EMP_STATUS_NAME = statusMap[MainObj.EMP_STATUS_NAME] || "";

                // if (MainObj.statusName == "Active") {
                //     MainObj.EMP_STATUS_NAME = "1";
                // }
                // else if (MainObj.statusName == "ON_Notice") {
                //     MainObj.EMP_STATUS_NAME = "2";
                // }
                // else if (MainObj.statusName == "Inactive") {
                //     MainObj.EMP_STATUS_NAME = "3";
                // }
                // else {
                //     MainObj.EMP_STATUS_NAME = "";
                // }

                return MainObj;
            });

            //Define which fields/columns to export and their labels
            const TableColumns = [
                { label: "EMPLOYEE_ID", property: "EMPLOYEE_ID" },
                { label: "FIRST_NAME", property: "FIRST_NAME" },
                { label: "LAST_NAME", property: "LAST_NAME" },
                { label: "EMAIL", property: "EMAIL" },
                { label: "DATE_OF_BIRTH", property: "DATE_OF_BIRTH" },
                { label: "EMPLOYEE_STATUS_ID", property: "EMP_STATUS_NAME" },
                { label: "STATUS_CHANGED_DATE", property: "STATUS_CHANGED_DATE" },
                { label: "DEGREE", property: "DEGREE" },
                { label: "UNIVERSITY", property: "UNIVERSITY" },
                { label: "GRADUATION_YEAR", property: "GRADUATION_YEAR" }
            ];

            //create the spreadsheet instance with metadata
            const MainSheet = new Spreadsheet({
                workbook: { columns: TableColumns },
                dataSource: MainData,
                fileName: "EmployeeDetails.xlsx",
                worker: false,//set true for larger datasets
                count: 0
            });

            //Build and auto-destroy the spreadsheet instance after use
            MainSheet.build().finally(function () {
                MainSheet.destroy();
            });
        },

        ExportTemplate() {
            const MainData = [{ EMPLOYEE_ID: "" }];


            var TableColumns = [
                { label: "EMPLOYEE_ID", property: "EMPLOYEE_ID" },
                { label: "FIRST_NAME", property: "FIRST_NAME" },
                { label: "LAST_NAME", property: "LAST_NAME" },
                { label: "EMAIL", property: "EMAIL" },
                { label: "DATE_OF_BIRTH", property: "DATE_OF_BIRTH" },
                { label: "EMPLOYEE_STATUS_ID", property: "EMPLOYEE_STATUS_ID" },
                { label: "STATUS_CHANGED_DATE", property: "STATUS_CHANGED_DATE" },
                { label: "DEGREE", property: "DEGREE" },
                { label: "UNIVERSITY", property: "UNIVERSITY" },
                { label: "GRADUATION_YEAR", property: "GRADUATION_YEAR" }
            ];

            var MainSheet = new Spreadsheet({
                workbook: { columns: TableColumns },
                dataSource: MainData,
                fileName: "EmployeeTemplate.xlsx",
                worker: false,
                count: 0
            });
            MainSheet.build().finally(function () {
                MainSheet.destroy();
            })
        },

        /**
     * Triggered on file upload—is responsible for reading an Excel file, converting the first sheet to CSV,
     * sending it to the backend via AJAX, and processing the success/failure response.
     */
        handleFileUpload() {
            const MainFileUploader = this.byId("fileUploader");
            const MainFile = MainFileUploader.oFileUpload.files[0];
            if (!MainFile) {
                sap.m.MessageToast.show("No file Selected");
                return;
            }

            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const record = new Uint8Array(e.target.result);
                    const excelfile = XLSX.read(record, { type: "array" });
                    const sheet = excelfile.SheetNames[0];
                    const firstsheet = excelfile.Sheets[sheet];
                    const csv = XLSX.utils.sheet_to_csv(firstsheet, { FS: ",", RS: "\n" });

                    sap.m.MessageToast.show("File read, uploading...");

                    $.ajax({
                        url: "/EMPservice/uploadData",
                        method: "POST",
                        contentType: "application/json",
                        data: JSON.stringify({ csv }),
                        success: (aResponse) => {
                            console.log("response::", aResponse);
                            this._processResponse(aResponse);
                            this._refreshTableAndClear();
                        },
                        error: (oError) => {
                            console.error("upload failed", oError.responseText || oError);
                            sap.m.MessageToast.show("Upload failed. See console");
                            this._refreshTableAndClear();
                        }
                    });
                } catch (err) {
                    console.error("XLSX parse error", e);
                    sap.m.MessageToast.show("Failed to read file");
                    this._refreshTableAndClear();
                }
            };

            reader.onerror = (e) => {
                console.error("FileReader error:", e);
                sap.m.MessageToast.show("Failed to read file");
            };

            reader.readAsArrayBuffer(MainFile);
        },

        /**
         * Processes backend response to display upload summary to user.
         * @param {Object} aResponse - Response object containing `.value` as array of results.
         */
        _processResponse(aResponse) {
            const FailedUpdate = [];
            const Successed = [];

            (aResponse.value || []).forEach(item => {
                if (item.logged === 'False') {
                    FailedUpdate.push(item.EMPLOYEE_ID);
                } else {
                    Successed.push(item.EMPLOYEE_ID);
                }
            });

            const successMsg = `${Successed.length} records updated successfully`;
            const failMsg = FailedUpdate.length > 0
                ? `\n\n${FailedUpdate.length} records failed to update having Employee ID:\n\n${FailedUpdate.join("\n")}`
                : "";

            sap.m.MessageBox.information(`${successMsg}${failMsg}`, { title: "Upload Summary" });
        },

        /**
         * Refreshes the employee table binding and clears the file uploader.
         */
        _refreshTableAndClear() {
            const MainTable = this.byId("EmpTable");
            const MainBinding = MainTable?.getBinding("items");
            MainBinding?.refresh();
            this.byId("fileUploader").clear();
        },



        handleDeletion() {
            try {
                $.ajax({
                    url: "/EMPservice/oldEmployeeCleanUp",
                    method: "POST",
                    success: (Response) => {
                        console.log("response::", Response);
                        if (Response.value.Deleted == "Yes") {
                            sap.m.MessageToast.show("File Deleted Successfully");
                        }
                        else {
                            sap.m.MessageToast.show("No files found for deletion");
                        }
                    },
                    error: (oError) => {
                        console.error("Deletion failed", oError.responseText || oError);
                    }
                });
            }
            catch (err) {
                console.error("XLSX parse error", e);
                sap.m.MessageToast.show("An error occured while deleting file");
            }

        }



    });
});