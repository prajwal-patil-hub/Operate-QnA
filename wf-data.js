// ─── Queries by workflow ──────────────────────────────────────────────────────
// Built-in journeys for DB Queries → Queries by workflow.
// One entry per query: journey › stage › tab › section › subsection › sql.
// {app_id} is filled from the Application ID box, {f_key} from F Key, {schema} from Schema.
// An Excel file loaded with Load File, or operate-data.js, replaces these.

var WF_DATA = [
  {"id":1,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Sourcing Info","subsection":"","name":"Sourcing Info","sql":"select * from {schema}.los_l_sourcinginfo where pid='{app_id}';","notes":""},
  {"id":2,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Proposed Loan","subsection":"","name":"Proposed Loan","sql":"select * from {schema}.los_nl_proposed_facility where pid='{app_id}';","notes":""},
  {"id":3,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Project Info","subsection":"","name":"Project Info","sql":"select * from {schema}.los_hl_sourcinginfo where pid='{app_id}';","notes":""},
  {"id":4,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Party Details","subsection":"Party details","name":"Party details","sql":"select * from {schema}.los_nl_basic_info where pid='{app_id}';","notes":""},
  {"id":5,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Party Details","subsection":"Occupation info","name":"Occupation info","sql":"select * from {schema}.LOS_NL_OCCUPATION_INFO where f_key='{f_key}';","notes":""},
  {"id":6,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Party Details","subsection":"KYC","name":"KYC","sql":"select * from {schema}.los_nl_kyc where f_key='{f_key}';","notes":""},
  {"id":7,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Party Details","subsection":"Address","name":"Address","sql":"select * from {schema}.los_nl_address where f_key='{f_key}';","notes":""},
  {"id":8,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Party Details","subsection":"MIS Data","name":"MIS Data","sql":"select * from {schema}.LOS_NL_MIS_DATA where f_key='{f_key}';","notes":""},
  {"id":9,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Party Details","subsection":"DFS","name":"DFS","sql":"select * from {schema}.los_nl_dfs where f_key='{f_key}';","notes":""},
  {"id":10,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Party Details","subsection":"Active Loan Accounts","name":"Active Loan Accounts","sql":"select SELECTED_HL_ACCOUNT from LOS_NL_PROPOSED_FACILITY a where PID LIKE '{app_id}'","notes":""},
  {"id":11,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DEAL INFO","section":"Income and Deductions","subsection":"","name":"Income and Deductions","sql":"select * from  LOS_NL_HL_INCOME  where pid='{app_id}';","notes":""},
  {"id":12,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"BUREAU CHECK","section":"Bureau Consent","subsection":"","name":"Bureau Consent","sql":"select * from  LOS_NL_BUREAU_CONSENT  where pid='{app_id}';","notes":""},
  {"id":13,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"BUREAU CHECK","section":"Credit Bureau","subsection":"","name":"Credit Bureau","sql":"select * from {schema}.los_nl_cb_details  where pid='{app_id}';","notes":""},
  {"id":14,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"BUREAU CHECK","section":"Credit Bureau","subsection":"Consumer CIC Bands","name":"Consumer CIC Bands","sql":"select * from {schema}.Los_Crg_Cic_Score where process_instance_id='{app_id}';","notes":""},
  {"id":15,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"BUREAU CHECK","section":"Credit Bureau","subsection":"Summary","name":"Summary","sql":"select * from {schema}.los_nl_eligible_risk  where wi_name='{app_id}';","notes":""},
  {"id":16,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"BUREAU CHECK","section":"Scorerating","subsection":"Scorerating","name":"Scorerating","sql":"select * from {schema}.los_nl_scorerating_parameters;","notes":""},
  {"id":17,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"KNOCK OFF RULES","section":"Knock Off rules","subsection":"","name":"Knock Off rules","sql":"select * from {schema}.los_nl_k_knockoffrules where pid='{app_id}';","notes":""},
  {"id":18,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"KNOCK OFF RULES","section":"Knock Off rules","subsection":"BRMS knockoffs","name":"BRMS knockoffs","sql":"select * from {schema}.los_his_brmsrules where processinstanceid='{app_id}';","notes":""},
  {"id":19,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"FINANCIAL INFO","section":"Personal Financial Information","subsection":"Assets","name":"Assets","sql":"select * from {schema}.Los_Nl_Al_Asset_Det where pid='{app_id}';","notes":""},
  {"id":20,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"FINANCIAL INFO","section":"Personal Financial Information","subsection":"Liabilities","name":"Liabilities","sql":"select * from {schema}.los_nl_al_liab_val where pid like '{app_id}';","notes":""},
  {"id":21,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"FINANCIAL INFO","section":"Personal Financial Information","subsection":"Additional Monthly Deduction","name":"Additional Monthly Deduction","sql":"select * from {schema}.Los_Nl_Pl_Mexpense where pid like '{app_id}';","notes":""},
  {"id":22,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"FINANCIAL INFO","section":"Personal Financial Information","subsection":"Networth","name":"Networth","sql":"select * from {schema}.Los_Nl_Al_Networth where pid like '{app_id}';","notes":""},
  {"id":23,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"COLLATERAL","section":"Property Valuation","subsection":"","name":"Property Valuation","sql":"select * from {schema}.los_nl_property_valuation where pid like 'HLOS%';","notes":""},
  {"id":24,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"COLLATERAL","section":"Legal","subsection":"","name":"Legal","sql":"select * from {schema}.agency_legal where pid like 'HLOS%';","notes":""},
  {"id":25,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"COLLATERAL","section":"Legal","subsection":"Details of Property Inspection","name":"Details of Property Inspection","sql":"select * from {schema}.los_hl_inspection_charges  where pid='{app_id}';","notes":""},
  {"id":26,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"COLLATERAL","section":"Collateral Security","subsection":"","name":"Collateral Security","sql":"select * from {schema}.los_cam_collateral_details where pid='{app_id}';","notes":""},
  {"id":27,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"COLLATERAL","section":"Collateral Summary","subsection":"","name":"Collateral Summary","sql":"select * from {schema}.los_l_collat_summary  where pid='{app_id}';","notes":""},
  {"id":28,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"COLLATERAL","section":"DFS details","subsection":"","name":"DFS details","sql":"select * from {schema}.los_nl_dfs_collateral where pid='{app_id}';","notes":""},
  {"id":29,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"COLLATERAL","section":"Rent","subsection":"","name":"Rent","sql":"select * from {schema}.los_hl_rentdetails where pid='{app_id}';","notes":""},
  {"id":30,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"LOAN ASSESSMENT","section":"Proposed Loan","subsection":"","name":"Proposed Loan","sql":"select * from {schema}.los_nl_proposed_facility where pid='{app_id}';","notes":""},
  {"id":31,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"LOAN ASSESSMENT","section":"Final Eligibility","subsection":"","name":"Final Eligibility","sql":"SELECT * FROM {schema}.LOS_NL_LA_FINALELIGIBILITY WHERE PID ='{app_id}'","notes":""},
  {"id":32,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"LOAN ASSESSMENT","section":"Terms and Conditions","subsection":"","name":"Terms and Conditions","sql":"select * from {schema}.los_hl_terms_and_conditions where wi_name='{app_id}';","notes":""},
  {"id":33,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"LOAN ASSESSMENT","section":"Terms and Release","subsection":"","name":"Terms and Release","sql":"select * from {schema}.los_hl_terms_and_conditions where wi_name='{app_id}';","notes":""},
  {"id":34,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"FRAUD CHECK","section":"","subsection":"","name":"FRAUD CHECK","sql":"select * from {schema}.los_nl_fraudcheck where pid like 'HLOS%';","notes":""},
  {"id":35,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DOCUMENT","section":"Inward Document","subsection":"","name":"Inward Document","sql":"select * from {schema}.los_dox_uploaddata where pid='{app_id}';","notes":""},
  {"id":36,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"DOCUMENT","section":"Inward Document","subsection":"Outward Document","name":"Outward Document","sql":"select * from {schema}.los_nl_generate_document where pid='{app_id}';","notes":""},
  {"id":37,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"ACTION","section":"Deviation","subsection":"","name":"Deviation","sql":"select * from {schema}.los_nl_deviationbrms where pid like 'HLOS%';","notes":""},
  {"id":38,"journey":"HOME LOAN","stage":"LEAD CAPTURE","tab":"ACTION","section":"Decision Details","subsection":"","name":"Decision Details","sql":"select * from {schema}.los_nl_action_history  where pid='{app_id}';","notes":""}
];

var WF_META = {
  "HOME LOAN": {
    "idPrefix": "HLOS-",
    "idWidth": 16,
    "examples": {
      "f_key": "32365"
    },
    "schema": "candlp",
    "schemas": [
      "candlp_uat"
    ]
  }
};
