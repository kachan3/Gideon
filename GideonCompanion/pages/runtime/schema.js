// Only versions for which this application has an explicit upgrade path.
export function canUpgradeSchema(from,to){
 return [40,41,42,43,44].includes(from)&&[40,41,42,43,44].includes(to)&&from<=to;
}
