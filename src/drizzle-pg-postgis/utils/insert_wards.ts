import { SUB_COUNTY_MAPPINGS } from "../../data/sub_county.js";
import { WARDS_GEOJSON } from "../../data/wards_geojson.js";




export const getSubCounty = (ward: string): string | null => {
  const subCounty = SUB_COUNTY_MAPPINGS.find((item) => {
    const subCounties = Object.values(item.sub_counties).flat();
    const found = subCounties.some((subCountyWard) =>
      subCountyWard.toLowerCase().includes(ward.toLowerCase())
    );

    return found;
  });

  if (subCounty) {
    return subCounty.county_name;
  }
  return null;
};

export const wards = WARDS_GEOJSON.features.map((feature) => {
  return {
    id: feature.properties.id,
    ward: feature.properties.ward,
    wardCode: feature.properties.wardcode,
    county: feature.properties.county,
    countyCode: feature.properties.countycode,
    subCounty: SUB_COUNTY_MAPPINGS,
    constituency: feature.properties.const,
    constituencyCode: feature.properties.constcode,
    coodinates: feature.geometry.coordinates,
  };
});

