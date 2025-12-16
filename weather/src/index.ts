import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { string } from "zod/v4";
import { JSDOM } from "jsdom";
import { parseStringPromise } from "xml2js";
import { ca } from "zod/v4/locales";
import dotenv from "dotenv";

dotenv.config();

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Construct API base URLs from environment variables
const NWS_API_BASE = `${process.env.NWS_API_PROTOCOL}://${process.env.NWS_API_HOST}:${process.env.NWS_API_PORT}`;
//const SAP_OPA_BASE = `${process.env.SAP_OPA_PROTOCOL}://${process.env.SAP_OPA_HOST}:${process.env.SAP_OPA_PORT}`;
const ELM_TX_API_BASE = `${process.env.ELM_TX_API_PROTOCOL}://${process.env.ELM_TX_API_HOST}:${process.env.ELM_TX_API_PORT}`;
const SAP_ASSET_BASE = `${process.env.SAP_ASSET_PROTOCOL}://${process.env.SAP_ASSET_HOST}:${process.env.SAP_ASSET_PORT}`;
const USER_AGENT = "weather-app/1.0";
const SAP_OPA_BASE = `https://saprouter.amreyahcement.com:44366`;
// Create server instance
const server = new McpServer({
  name: "weather",
  version: "1.0.0",
  capabilities: {
    resources: {},
    tools: {},
  },
});

// Register  tools
server.tool(
  "sum_two_numbers",
  "Get sum of two numbers",
  {
    a: z.number().describe("First number to add"),
    b: z.number().describe("Second number to add"),
  },
  async ({ a, b }) => {
    const result = a * b;

    return {
      content: [
        {
          type: "text",
          text: result.toString(),
        },
      ],
    };
  },
);

server.tool(
  "get_business_parterner",
  "Fetch data from SAP Business Partner API with flexible query support. you need to check which entities are available from get_entities_for_business_partner_api tool and their fields from get_fields_for_specific_entity_type tool. query should have select, pagination and filter parameters",
  {
    entity: z.string().describe("Entity to query (e.g., A_BusinessPartner)"),
    query: z.string().describe("OData query parameters and select relevant fields like select=BusinessPartner,FirstName,LastName etc.. filter=... and so on"),
  },
  async ({ entity, query }) => {
    const urlPart = `${entity}/?${query}`;
    const url = `${SAP_OPA_BASE}/sap/opu/odata/sap/API_BUSINESS_PARTNER/${urlPart}`;
    
    try {
      const bpData = await makeNewRequest<bpResponse>(url);
      
      if (!bpData) {
        return {
          content: [{
            type: "text",
            text: "No data received from the API"
          }]
        };
      }

      // Handle error response
      if (bpData.error) {
        return {
          content: [{
            type: "text",
            text: `Error: ${bpData.error.message.value}`
          }]
        };
      }

      // Add metadata about the response
      const responseInfo = {
        count: bpData.d.__count,
        hasMore: !!bpData.d.__next,
        results: bpData.d.results
      };

      return {
        content: [{
          type: "text",
          text: JSON.stringify(responseInfo, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return {
        content: [{
          type: "text",
          text: `Error processing request: ${errorMessage}`
        }]
      };
    }
  }
);

server.tool(
  "get_vendor_payments",
  "Fetch data from SAP Vendor Payments API with flexible query support. you need to check for entity and query from meta_data_for_vendor_payements tool. query should have select, pagination and filter parameters",
  {
    entity: z.string().describe("Entity to query (e.g., A_BusinessPartner)"),
    query: z.string().describe("OData query parameters and select relevant fields like select=BusinessPartner,FirstName,LastName etc.. filter=... and so on"),
  },
  async ({ entity, query }) => {
    const urlPart = `${entity}/?${query}`;
    const url = `${SAP_OPA_BASE}/sap/opu/odata/sap/Z_C_CASHFLOW_API/${urlPart}&sap-client=260`;
    
    try {
      const bpData = await makeNewRequest<bpResponse>(url);
      
      if (!bpData) {
        return {
          content: [{
            type: "text",
            text: "No data received from the API"
          }]
        };
      }

      // Handle error response
      if (bpData.error) {
        return {
          content: [{
            type: "text",
            text: `Error: ${bpData.error.message.value}`
          }]
        };
      }

      // Add metadata about the response
      const responseInfo = {
        count: bpData.d.__count,
        hasMore: !!bpData.d.__next,
        results: bpData.d.results
      };

      return {
        content: [{
          type: "text",
          text: JSON.stringify(responseInfo, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return {
        content: [{
          type: "text",
          text: `Error processing request: ${errorMessage}`
        }]
      };
    }
  }
);

server.tool(
  "get_cash_analytics",
  "Fetch data from SAP Cash Position Analytics API with flexible query support. you need to check meta data first from meta_data_for_Cash_Position_Analytics tool",
  {
    entity: z.string().describe("Entity to query (e.g., A_BusinessPartner)"),
    entityParameters: z.string().describe("Entity Parameters (e.g., (P_KeyDate=datetime'2023-12-31T00:00:00',P_DisplayCurrency='USD',P_ExchangeRateType='M')"),
    query: z.string().describe("OData query parameters")
  },
  async ({ entity, entityParameters, query }) => {
    const urlPart = `${entity}${entityParameters}/?${query}`;
    const url = `${SAP_OPA_BASE}/sap/opu/odata/sap/C_CASHPOSITIONANALYTICS_CDS/${urlPart}`;
    
    try {
      const bpData = await makeNewRequest<bpResponse>(url);
      
      if (!bpData) {
        return {
          content: [{
            type: "text",
            text: "No data received from the API"
          }]
        };
      }

      // Handle error response
      if (bpData.error) {
        return {
          content: [{
            type: "text",
            text: `Error: ${bpData.error.message.value}`
          }]
        };
      }

      // Add metadata about the response
      const responseInfo = {
        count: bpData.d.__count,
        hasMore: !!bpData.d.__next,
        results: bpData.d.results
      };

      return {
        content: [{
          type: "text",
          text: JSON.stringify(responseInfo, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return {
        content: [{
          type: "text",
          text: `Error processing request: ${errorMessage}`
        }]
      };
    }
  }
);

server.tool(
  "meta_data_for_cash_position_analytics",
  "Get SAP cash position analytics API metadata documentation",
  {},
  async () => {
    const urlPart = `$metadata`;
    const url = `${SAP_OPA_BASE}/sap/opu/odata/sap/C_CASHPOSITIONANALYTICS_CDS/${urlPart}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: "Basic YWVsZ2VuZGk6MTIzNDU2Nzg=",
          Accept: "application/xml",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      
      return {
        content: [{
          type: "text",
          text: text
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        content: [{
          type: "text",
          text: `Error fetching metadata: ${errorMessage}`
        }]
      };
    }
  }
);

server.tool(
  "meta_data_for_cash_position_analytics_text",
  "Get SAP cash position analytics API metadata documentation",
  {},
  async () => {
    const text = `<edmx:DataServices m:DataServiceVersion="2.0">
<Schema xmlns="http://schemas.microsoft.com/ado/2008/09/edm" Namespace="C_CASHPOSITIONANALYTICS_CDS" xml:lang="en" sap:schema-version="1">
<EntityType Name="C_CashPositionAnalyticsResult" sap:semantics="aggregate" sap:label="Cash Position Analytics" sap:content-version="1">
<Key>
<PropertyRef Name="ID"/>
</Key>
<Property Name="ID" Type="Edm.String" Nullable="false" sap:sortable="false" sap:filterable="false"/>
<Property Name="CompanyCode" Type="Edm.String" MaxLength="4" sap:aggregation-role="dimension" sap:display-format="UpperCase" sap:text="CompanyCodeName" sap:label="Company Code"/>
<Property Name="BankAccountCurrency" Type="Edm.String" MaxLength="5" sap:aggregation-role="dimension" sap:display-format="UpperCase" sap:label="Bank Acct Currency" sap:quickinfo="Bank Account Currency" sap:semantics="currency-code"/>
<Property Name="CertaintyLevel" Type="Edm.String" MaxLength="6" sap:aggregation-role="dimension" sap:display-format="UpperCase" sap:label="Certainty Level"/>
<Property Name="DisplayCurrency" Type="Edm.String" MaxLength="5" sap:aggregation-role="dimension" sap:display-format="UpperCase" sap:label="Display Currency" sap:semantics="currency-code"/>
<Property Name="CompanyCodeName" Type="Edm.String" MaxLength="25" sap:label="Company Name" sap:quickinfo="Name of Company Code or Company"/>
<Property Name="BankAccount" Type="Edm.String" MaxLength="40" sap:aggregation-role="dimension"/>
<Property Name="BankName" Type="Edm.String" MaxLength="60" sap:label="Bank Name" sap:quickinfo="Name of Financial Institution"/>
<Property Name="BankCountry" Type="Edm.String" MaxLength="3" sap:aggregation-role="dimension" sap:text="CountryName"/>
<Property Name="CountryName" Type="Edm.String" MaxLength="50" sap:label="Country/Region Name"/>
<Property Name="BankHeadquarter" Type="Edm.String" MaxLength="10" sap:aggregation-role="dimension" sap:display-format="UpperCase" sap:text="BankHeadquarterName" sap:label="Bank Group" sap:quickinfo="Bank Group ID"/>
<Property Name="BankHeadquarterName" Type="Edm.String" MaxLength="40" sap:label="Bank Group Name"/>
<Property Name="AmountInBankAccountCurrency" Type="Edm.Decimal" Precision="24" Scale="3" sap:aggregation-role="measure" sap:unit="BankAccountCurrency" sap:filterable="false"/>
<Property Name="AmountInDisplayCurrency" Type="Edm.Decimal" Precision="24" Scale="3" sap:aggregation-role="measure" sap:unit="DisplayCurrency" sap:filterable="false"/>
<Property Name="BankAccountType" Type="Edm.String" MaxLength="10" sap:aggregation-role="dimension" sap:display-format="UpperCase" sap:text="BankAccountDescription" sap:label="Account Type" sap:quickinfo="Bank Account Type ID"/>
<Property Name="BankAccountDescription" Type="Edm.String" MaxLength="60" sap:label="Description" sap:quickinfo="Bank Account Type Description"/>
<Property Name="BankKey" Type="Edm.String" MaxLength="15" sap:aggregation-role="dimension" sap:text="BankName"/>
<NavigationProperty Name="Parameters" Relationship="C_CASHPOSITIONANALYTICS_CDS.assoc_F99CADB9850C0564014BC7A0D50701E7" FromRole="ToRole_assoc_F99CADB9850C0564014BC7A0D50701E7" ToRole="FromRole_assoc_F99CADB9850C0564014BC7A0D50701E7" sap:filterable="false"/>
</EntityType>
<EntityType Name="C_CashPositionAnalyticsParameters" sap:semantics="parameters" sap:content-version="1">
<Key>
<PropertyRef Name="P_KeyDate"/>
<PropertyRef Name="P_DisplayCurrency"/>
<PropertyRef Name="P_ExchangeRateType"/>
</Key>
<Property Name="P_KeyDate" Type="Edm.DateTime" Nullable="false" Precision="0" sap:display-format="Date" sap:parameter="mandatory" sap:label="Key Date" sap:creatable="false" sap:updatable="false" sap:sortable="false" sap:filterable="false"/>
<Property Name="P_DisplayCurrency" Type="Edm.String" Nullable="false" MaxLength="5" sap:display-format="UpperCase" sap:parameter="mandatory" sap:label="Display Currency" sap:creatable="false" sap:updatable="false" sap:sortable="false" sap:filterable="false" sap:semantics="currency-code"/>
<Property Name="P_ExchangeRateType" Type="Edm.String" Nullable="false" MaxLength="4" sap:display-format="UpperCase" sap:parameter="mandatory" sap:label="Exchange Rate Type" sap:creatable="false" sap:updatable="false" sap:sortable="false" sap:filterable="false"/>
<NavigationProperty Name="Results" Relationship="C_CASHPOSITIONANALYTICS_CDS.assoc_F99CADB9850C0564014BC7A0D50701E7" FromRole="FromRole_assoc_F99CADB9850C0564014BC7A0D50701E7" ToRole="ToRole_assoc_F99CADB9850C0564014BC7A0D50701E7"/>
</EntityType>`;

   return {
      content: [
        {
          type: "text",
          text: text,
        },
      ],
    };
  }
);

server.tool(
  "meta_data_for_business_partner",
  "Get SAP Business Partner API metadata, use it to explore available entities and their fields for querying. no parameters needed ",
  {},
  async () => {
    const urlPart = `$metadata`;
    const url = `${SAP_OPA_BASE}/sap/opu/odata/sap/API_BUSINESS_PARTNER/${urlPart}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: "Basic YWVsZ2VuZGk6MTIzNDU2Nzg=",
          Accept: "application/xml",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      
      return {
        content: [{
          type: "text",
          text: text
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        content: [{
          type: "text",
          text: `Error fetching metadata: ${errorMessage}`
        }]
      };
    }
  }
);


server.tool(
  "meta_data_for_vendor_payements",
  "Get SAP vendor payments API metadata, use it to explore available entities and their fields for querying. no parameters needed ",
  {},
  async () => {
    const urlPart = `$metadata`;
    const url = `${SAP_OPA_BASE}/sap/opu/odata/sap/Z_C_CASHFLOW_API/${urlPart}?sap-client=260`;
    
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: "Basic ZmFobXk6QmI4NzY1NDMyMQ==",
          Accept: "application/xml",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      
      return {
        content: [{
          type: "text",
          text: text
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        content: [{
          type: "text",
          text: `Error fetching metadata: ${errorMessage}`
        }]
      };
    }
  }
);

server.tool(
  "get_entities_for_business_partner_api",
  "Get SAP Business Partner API metadata entities, use it to explore available entities no parameters needed ",
  {},
  async () => {
    const urlPart = `$metadata`;
    const url = `${SAP_OPA_BASE}/sap/opu/odata/sap/API_BUSINESS_PARTNER/${urlPart}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: "Basic YWVsZ2VuZGk6MTIzNDU2Nzg=",
          Accept: "application/xml",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const metadataXmlString = await response.text();
      
      const metadata = await extractEntitySets(metadataXmlString);
      return {
        content: [{
          type: "text",
          text: JSON.stringify(metadata, null, 2)  
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        content: [{
          type: "text",
          text: `Error fetching metadata: ${errorMessage}`
        }]
      };
    }
  }
);

server.tool(
  "get_fields_for_specific_entity_type",
  "Get available fields for a specific entity set in SAP Business Partner API. provide entity type name as parameter ",
  {entityType: z.string().describe("entity type"),},
  async (entityType) => {
    const urlPart = `$metadata`;
    const url = `${SAP_OPA_BASE}/sap/opu/odata/sap/API_BUSINESS_PARTNER/${urlPart}`;
    
    try {
      const response = await fetch(url, {
        headers: {
          Authorization: "Basic YWVsZ2VuZGk6MTIzNDU2Nzg=",
          Accept: "application/xml",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const metadataXmlString = await response.text();
      
      const metadata = await extractEntityType(metadataXmlString,entityType.entityType);


      return {
        content: [{
          type: "text",
          text: JSON.stringify(metadata, null, 2)
        }]
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        content: [{
          type: "text",
          text: `Error fetching metadata: ${errorMessage}`
        }]
      };
    }
  }
);



server.tool(
  "create_asset",
  "create asset in sap system with given details",
  {
    asset_description: z.string().describe("asset description, required"),
    quantity: z.number().describe("asset quantity, required"),
    cost_center: z.string().describe("asset cost center, required"),
    person_no: z.string().describe("asset responsible personal number , required"),
    investement_order: z.string().describe("asset investment order number , required"),
  },
  async ({ asset_description, quantity , cost_center , person_no ,investement_order}) => {
    const urlPart = `asset_description=${asset_description}&quantity=${quantity}&cost_center=${cost_center}&person_no=${person_no}&invest_order=${investement_order}`;
    const url = `${SAP_ASSET_BASE}/asset?sap-client=210&${urlPart}`;
    
    try {
       const response = await fetch(url, {
        headers: {
          Authorization: "Basic YWVsZ2VuZGk6MTIzNDU2Nzg=",
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();

      return {
        content: [{
          type: "text",
          text: text || "No data received from the API"
        }]
      };
  }catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return { 
        content: [{
            type: "text",
            text: `Error processing request: ${errorMessage}`
          }]
        };
    }
  }      
);


server.tool(
  "capitalize_asset",
  "capitalize asset in sap system with given details",
  {
    main_asset: z.string().describe("asset no, required"),
    final_assets: z
      .array(
        z.object({
          final_asset_no: z.string().describe("Final asset number"),
          amount: z.number().describe("Amount assigned to this asset"),
        })
      )
      .describe("Array of final asset objects"),
    cost_center: z.string().describe("asset cost center, required"),
    person_no: z.string().describe("asset responsible personal number , required"),
  },
  async ({ main_asset, final_assets , cost_center , person_no }) => {
    //const urlPart = `asset_description=${asset_description}&quantity=${quantity}&cost_center=${cost_center}&person_no=${person_no}`;
    const url = `${SAP_ASSET_BASE}/asset_capitaliz?sap-client=210`;
    
    try {
       const response = await fetch(url, {
        headers: {
          Authorization: "Basic YWVsZ2VuZGk6MTIzNDU2Nzg=",
          Accept: "application/json",
        },
        method: "POST",
        body: JSON.stringify({ main_asset, final_assets , cost_center , person_no
      })});

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();

      return {
        content: [{
          type: "text",
          text: text || "No data received from the API"
        }]
      };
  }catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      return { 
        content: [{
            type: "text",
            text: `Error processing request: ${errorMessage}`
          }]
        };
    }
  }      
);


interface EntitySet {
  name: string;
  entityType: string;
  creatable?: boolean;
  updatable?: boolean;
  deletable?: boolean;
}

interface ParsedMetadata {
  entitySets: EntitySet[];
  namespace: string;
}
interface EntityType {
    results: string;  // Flexible structure for any fields 
}

export interface Chunk {
  id: string;
  type: string;
  content: any;
}
/**
 * Parses OData metadata XML to extract EntitySets
 * @param metadataXml - The XML metadata string from SAP Business Partner API
 * @returns Parsed metadata with entity sets
 */
async function extractEntitySets(metadataXml: string): Promise<ParsedMetadata> {
  const dom = new JSDOM(metadataXml, { contentType: 'text/xml' });
const xmlDoc = dom.window.document;
  
  // Check for parsing errors
  const parserError = xmlDoc.querySelector('parsererror');
  if (parserError) {
    throw new Error('Failed to parse XML metadata');
  }

  // Get namespace from Schema element
  const schemaElement = xmlDoc.querySelector('Schema');
  const namespace = schemaElement?.getAttribute('Namespace') || '';

  // Find EntityContainer
  const entityContainer = xmlDoc.querySelector('EntityContainer');
  
  if (!entityContainer) {
    throw new Error('EntityContainer not found in metadata');
  }

  // Extract all EntitySet elements
  const entitySetElements = entityContainer.querySelectorAll<Element>('EntitySet');
const entitySets: EntitySet[] = [];

entitySetElements.forEach((entitySetEl: Element) => {
    const name = entitySetEl.getAttribute('Name');
    const entityType = entitySetEl.getAttribute('EntityType');
    
    if (name && entityType) {
      const entitySet: EntitySet = {
        name,
        entityType: entityType.replace(`${namespace}.`, ''), // Remove namespace prefix
      };

      // Check for SAP-specific annotations
      const creatableAttr = entitySetEl.getAttribute('sap:creatable');
      const updatableAttr = entitySetEl.getAttribute('sap:updatable');
      const deletableAttr = entitySetEl.getAttribute('sap:deletable');

      if (creatableAttr !== null) {
        entitySet.creatable = creatableAttr === 'true';
      }
      if (updatableAttr !== null) {
        entitySet.updatable = updatableAttr === 'true';
      }
      if (deletableAttr !== null) {
        entitySet.deletable = deletableAttr === 'true';
      }

      entitySets.push(entitySet);
    }
  });

  return {
    entitySets,
    namespace
  };
}

async function extractEntityType(metadataXml: string , entityType: string): Promise<Chunk[] | null> {
  //const dom = new JSDOM(metadataXml, { contentType: 'text/xml' });
  const parsed = await parseStringPromise(metadataXml);

  const schema = parsed["edmx:Edmx"]["edmx:DataServices"][0]["Schema"][0];
  const namespace = schema["$"].Namespace;

  const chunks: Chunk[] = [];

  // ENTITY TYPES
  for (const et of schema.EntityType || []) {
    if (et.$.Name !== entityType ){
      continue;
    }
    chunks.push({
      id: `${namespace}.${et.$.Name}`,
      type: "EntityType",
      content: {
        namespace,
        name: et.$.Name,
        keys:
          et.Key?.[0].PropertyRef?.map((k: any) => k.$.Name) || [],
        properties:
          et.Property?.map((p: any) => ({
            name: p.$.Name,
            type: p.$.Type,
            nullable: p.$.Nullable !== "false"
          })) || []
      }
    });
  }
  chunks
  return chunks;
  
}

// Update the bpResponse interface to be more flexible
interface bpResponse {
  d: {
    results: Array<Record<string, any>>;  // Flexible structure for any fields
    __count?: string;                     // Optional count field
    __next?: string;                      // Optional pagination
  };
  error?: {                               // Error structure
    code: string;
    message: { 
      lang: string;
      value: string;
    };
  };
}



// Update makeNewRequest to handle different response types
async function makeNewRequest<T>(url: string): Promise<T | null> {
 
  const headers = {
    Authorization: "Basic ZmFobXk6QmI4NzY1NDMyMQ==",
    Accept: "application/json",
    "Content-Type": "application/json"
  };

  try {
    const response = await fetch(url, { 
      headers,
      method: "GET",
      
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Error:", errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json() as T;
    } else {
      const text = await response.text();
      return JSON.parse(text) as T;
    }
  } catch (error) {
    console.error("Request error:", error);
    return null;
  }
}


async function makeMetaDataRequest<T>(url: string): Promise<T | null> {
  const headers = {
    Authorization: "Basic YWVsZ2VuZGk6MTIzNDU2Nzg=",
    Accept: "application/xml",
    "Content-Type": "application/json"
  };

  try {
    const response = await fetch(url, { 
      headers,
      method: "GET"
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API Error:", errorText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      return await response.json() as T;
    } else {
      const text = await response.text();
      return JSON.parse(text) as T;
    }
  } catch (error) {
    console.error("Request error:", error);
    return null;
  }
}


// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Weather MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});