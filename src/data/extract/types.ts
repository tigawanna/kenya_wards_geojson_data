export interface GeoJSONFeature<G, P> {
  type: "Feature";
  properties: P;
  geometry: G;
}

export interface GeoJSONFeatureCollection<G, P> {
  type: "FeatureCollection";
  features: GeoJSONFeature<G, P>[];
}

export interface PolygonGeometry {
  type: "Polygon";
  coordinates: number[][][];
}

export interface MultiPolygonGeometry {
  type: "MultiPolygon";
  coordinates: number[][][][];
}

export type AnyPolygonGeometry = PolygonGeometry | MultiPolygonGeometry;

export interface ConstituencyProperties {
  constituency_code: number;
  constituency_name: string;
  county_name: string;
  county_code: number;
}

export interface CountyShapefileProperties {
  OBJECTID: number;
  ID_: number;
  COUNTY_NAM: string;
  CONST_CODE: number;
  CONSTITUEN: string;
  COUNTY_COD: number;
  Shape_Leng: number;
  Shape_Area: number;
}

export interface CountyProperties {
  county_code: number;
  county_name: string;
}

export interface ConstituencyRecord {
  constituency_code: number;
  constituency_name: string;
  county_name: string;
  county_code: number;
}

export interface CountyRecord {
  county_code: number;
  county_name: string;
}

export type ConstituencyFeature = GeoJSONFeature<AnyPolygonGeometry, ConstituencyProperties>;
export type ConstituencyFeatureCollection = GeoJSONFeatureCollection<AnyPolygonGeometry, ConstituencyProperties>;

export type CountyFeature = GeoJSONFeature<AnyPolygonGeometry, CountyProperties>;
export type CountyFeatureCollection = GeoJSONFeatureCollection<AnyPolygonGeometry, CountyProperties>;

export interface WardSourceProperties {
  id: string;
  wardcode: string;
  ward: string;
  countycode: number;
  county: string;
  const: string;
  constcode: number;
  Rownum: string;
  wardcounty: string;
}

export interface WardProperties {
  ward_code: string;
  ward_name: string;
  county_code: number;
  county_name: string;
  constituency_code: number;
  constituency_name: string;
}

export interface WardRecord {
  ward_code: string;
  ward_name: string;
  county_code: number;
  county_name: string;
  constituency_code: number;
  constituency_name: string;
}

export type WardSourceFeature = GeoJSONFeature<MultiPolygonGeometry, WardSourceProperties>;

export interface WardSourceFeatureCollection {
  type: "FeatureCollection";
  name: string;
  crs: { type: string; properties: { name: string } };
  features: WardSourceFeature[];
}

export type WardFeature = GeoJSONFeature<MultiPolygonGeometry, WardProperties>;
export type WardFeatureCollection = GeoJSONFeatureCollection<MultiPolygonGeometry, WardProperties>;
