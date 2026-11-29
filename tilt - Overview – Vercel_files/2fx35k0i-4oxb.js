;!function(){try { var e="undefined"!=typeof globalThis?globalThis:"undefined"!=typeof global?global:"undefined"!=typeof window?window:"undefined"!=typeof self?self:{},n=(new e.Error).stack;n&&((e._debugIds|| (e._debugIds={}))[n]="b5ece0f0-63e9-c286-81ac-8ab3c1ad1e08")}catch(e){}}();
(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,7410911,a=>{"use strict";var b,c=a.i(268049),d=a.i(7695018),e=a.i(6006034),f=a.i(6714817),g=a.i(4751573),h=a.i(9578312),i=a.i(4774265),j=a.i(516467);function k(a,b){return+(0,j.f)(a)<+(0,j.f)(b)}var l=a.i(3793583),m=a.i(8800309),n=a.i(752872),o=a.i(6934786),p="defaultOrderingRollup";function q(a){let{orderDirection:b}=a;return"asc"===b?"ASC":"DESC"}var r={p50:.5,p75:.75,p90:.9,p95:.95,p99:.99};function s(a){let b=arguments.length>1&&void 0!==arguments[1]&&arguments[1],c=b?`raw.${a.ref}`:a.ref;return a.template.replaceAll("$ref",c)}var t=`
{% if defined(excludeProjectIds) %}
  AND projectId NOT IN {{ Array(excludeProjectIds, 'String') }}
{% end %}`;function u(a,b){let c=arguments.length>2&&void 0!==arguments[2]&&arguments[2];return`projectId IN (
    SELECT projectId FROM Vercel_Shared.projects_by_project_id__v1 FINAL
    WHERE (projectId, ownerId) in (SELECT projectId, ownerId FROM Vercel_Shared.projects_by_owner_id__v1 FINAL where ownerId={{ String(${b}, required=True) }})
  )
{% if defined(${a}) %}
  AND projectId IN {{ Array(${a}, 'String') }}
{% end %}

${c?"":t}`}function v(a,b){let c=arguments.length>2&&void 0!==arguments[2]&&arguments[2];return`storeId IN (
    SELECT storeId FROM Vercel_Shared.stores_v2 FINAL WHERE ownerId = {{ String(${b}, required=True) }} AND storeName != ''
    {% if defined(${a}) %}
      AND hasAny(projectIds, {{ Array(${a}, 'String') }})
    {% end %}
    ${c?"":"{% if defined(excludeProjectIds) %} AND NOT hasAny(projectIds, {{ Array(excludeProjectIds, 'String') }}) {% end %}"}
  )`}function w(a,b){let{orderBy:c=p,...d}=a,{baseTable:e,aggregationFunction:f}=b,g="Others",h=q(d),i=d.summaryOnly?d.groupBy:[...d.groupBy,"timestamp"],j=Object.entries(d.rollups).map(a=>{let[b,c]=a;return`${["sum","persecond","percent","unique"].includes(c.aggregation)?`${f(c,"finalizeAggregation")}(combined.${b})`:`toNullable(${f(c,"finalizeAggregation")}(combined.${b}))`} as ${b}`}).join(",\n      "),k=Object.entries(d.rollups).map(a=>{let[b,c]=a;return`${f(c,"Merge")}(combined.${b}) OVER (${d.groupBy.length>0?`PARTITION BY ${d.groupBy.join(", ")}`:""}) as summary_${b}`}).join(",\n      "),l=c in d.rollups?c:Object.keys(d.rollups)[0]??"",o=d.rollups[l];if(!o)throw Error(`Unable to find ordering rollup: ${l}`);let r=Object.entries(d.rollups).map(a=>{let[b,c]=a;return`${f(c,"MergeState")}(${b}) as ${b}`}).join(",\n        "),s=0===i.length?"":`GROUP BY ${i.join(", ")}`,t="truncate"===d.tailRollup?"WHERE in_result":"",u=a=>`
    SELECT
      ${i.map(a=>`${a}, `).join("")}
      ${j},
      ${k}
    FROM (
      WITH
        (${d.groupBy.map(a=>`${e}.${a}`).join(", ")}) IN (
${a}
        ) as in_result
      SELECT
        ${d.summaryOnly?"":"timestamp,"}
        ${d.groupBy.map(a=>`if(in_result, toString(${a}), '${g}') as ${a},`).join("\n        ")}
        ${r}
      FROM ${e}
      ${t}
      ${s}
    ) AS combined
  `;if("top_by_last_bucket"===d.limitRanking){let a=(0,n.D)(d.bucketTimezone),b=a&&(d.granularity.days||d.granularity.months)?`, '${a}'`:"";return u(`          WITH
            ${(0,m.J)(d.endTime)} - ${(0,m.W)(d.granularity)} as last_bucket_end_time,
            toStartOfInterval(now(), ${(0,m.W)(d.granularity)}${b}) - ${(0,m.W)(d.granularity)} as last_bucket_now
          SELECT ${d.groupBy.join(", ")}
          FROM ${e}
          WHERE timestamp = if(last_bucket_end_time < last_bucket_now, last_bucket_end_time, last_bucket_now)
          ${0===d.groupBy.length?"":`GROUP BY ${d.groupBy.join(", ")}`}
          ORDER BY ${f(o,"Merge")}(${l}) ${h}
          LIMIT ${d.limit}`)}if(x(d))return u(`          SELECT ${d.groupBy.join(", ")}
          FROM ${e}
          GROUP BY ${d.groupBy.join(", ")}
          ORDER BY ${f(o,"Merge")}(${l}) ${h}
          LIMIT ${d.limit}`);let v=Object.entries(d.rollups).map(a=>{let[b,c]=a;return`${f(c,"Merge")}(${b}) OVER (${d.groupBy.length>0?`PARTITION BY ${d.groupBy.join(", ")}`:""}) as summary_${b}`}).join(",\n            ");return`
    SELECT
      ${i.map(a=>`${a}, `).join("")}
      ${j},
      ${k}
    FROM (
      SELECT
        ${d.summaryOnly?"":"timestamp,"}
        ${d.groupBy.map(a=>`if(rank > ${d.limit}, '${g}', toString(${a})) as ${a},`).join("\n")}
        ${r}
      FROM (
        SELECT *, dense_rank() OVER (ORDER BY summary_${l} ${h}${d.groupBy.map(a=>`, ${a}`).join("")}) as rank
        FROM (
            SELECT *, ${v}
            FROM ${e}
        )
        ORDER BY summary_${l} ${h}
      )
      ${"truncate"===d.tailRollup?`WHERE rank <= ${d.limit}`:""}
      ${s}
    ) as combined
  `}function x(a){let{groupBy:b}=a;return y({groupBy:b}).some(a=>(0,h.w)(a))}function y(a){let{groupBy:b}=a;return b.map(a=>z(a).parts[0]).filter(a=>!!a)}function z(a){let b=(0,e.parse)(a);return{identifier:b.identifier,parts:b.parts??[b.identifier]}}function A(a){let{granularity:b,bucketTimezone:c,summaryOnly:d,limitRanking:e}=a,f=arguments.length>1&&void 0!==arguments[1]?arguments[1]:"timestamp";if(d&&"top_by_last_bucket"!==e)return"";let g=(0,m.W)(b),h=(0,n.D)(c);return h&&(b.days||b.months)?`toStartOfInterval(${f}, ${g}, '${h}')`:`toDateTime(toStartOfInterval(${f}, ${g}))`}function B(a,b){let{limit:c}=a,{enabled:d,by:e}=b;return d?`LIMIT ${c} BY ${e}`:""}function C(a){let b,c=arguments.length>1&&void 0!==arguments[1]?arguments[1]:{},d=a.groupBy.map((a,b)=>{let{parts:c}=z(a),[d,...e]=c;if(!d)throw Error(`Invalid groupBy reference: ${a}`);let f=o.$[d];if(f&&(0,o.u)(f)&&!(0,o.R)(f)&&f.storageType.toUpperCase().includes("JSON")&&0===e.length)return{groupByRef:a,sqlAlias:`groupBy_${b}`,groupExpression:{template:"arrayJoin(JSONExtractKeys($ref))",ref:a},isJoinedDimension:!1};if(f&&(0,o.u)(f)&&!(0,o.R)(f)&&f.storageType.toUpperCase().startsWith("MAP(")&&0===e.length)return{groupByRef:a,sqlAlias:`groupBy_${b}`,groupExpression:{template:"arrayJoin(mapKeys($ref))",ref:a},isJoinedDimension:!1};if(e.length>0){let c=e.map(m.H);if(f&&(0,o.u)(f)&&!(0,o.R)(f)&&f.storageType.toUpperCase().startsWith("MAP(")){if(c.length>1)throw Error(`Map dimensions only support one nested key. Received: ${a}`);let[e]=c;return{groupByRef:a,sqlAlias:`groupBy_${b}`,groupExpression:{template:`if(mapContains($ref, ${e}), $ref[${e}], NULL)`,ref:d},isJoinedDimension:!1}}let g=1===c.length?`simpleJSONExtractString($ref, ${c[0]})`:`JSONExtractString($ref, ${c.join(", ")})`,h=1===c.length?`simpleJSONExtractRaw($ref, ${c[0]})`:`JSONExtractRaw($ref, ${c.join(", ")})`;return{groupByRef:a,sqlAlias:`groupBy_${b}`,groupExpression:{template:`coalesce(nullIf(${g}, ''), ${h})`,ref:d},isJoinedDimension:!1}}let g=!!(f&&(0,o.R)(f));return{groupByRef:a,sqlAlias:a,groupExpression:{template:"$ref",ref:a},singlePassGroupExpression:f&&(0,o.u)(f)&&f.groupByExpression&&0===e.length?{template:f.groupByExpression.template,ref:f.groupByExpression.ref??d}:void 0,isJoinedDimension:g}}),e=d.map(a=>a.sqlAlias),f=[...d.map(a=>({outputRef:a.groupByRef,executionRef:a.sqlAlias,selectSql:`toNullable(${a.sqlAlias}) as ${(0,m.a)(a.groupByRef)}`})),...a.summaryOnly?[]:[{outputRef:"timestamp",executionRef:"timestamp",selectSql:"toNullable(timestamp) as timestamp"}]],{defaultOrderingRollup:g,includeOrderingRollupInSummaryTail:h=!0,orderByMode:i="summary_first"}=c,j={...a.rollups};g?(b=a.orderBy??p,a.orderBy||(j[p]=g)):b=a.orderBy??Object.keys(a.rollups)[0]??p;let k=Object.keys(a.rollups).filter(a=>!!h||a!==b).map(a=>`summary_${a}`);return{outputGroupings:f,groupBySqlParts:d,executionGroupBy:e,rollups:j,orderBy:[..."group_first"===i?[]:[`summary_${b} ${q(a)}`],...e,...k,...a.summaryOnly?[]:["timestamp"]]}}function D(a){let b=(0,m.W)(a.granularity),c=(0,n.D)(a.bucketTimezone),d=c&&(a.granularity.days||a.granularity.months)?`, '${c}'`:"",e=a=>d?a:`toDateTime(${a})`;return{fillFrom:e(`toStartOfInterval(${(0,m.J)(a.startTime)}, ${b}${d})`),fillTo:e(`toStartOfInterval(${(0,m.J)(a.endTime)}, ${b}${d})`),interval:b}}function E(a,b){let c=b.finalSelectOverride??`SELECT ${b.outputGroupings.map(a=>`${a.selectSql}, `).join("")}
${a.summaryOnly?"":`${Object.entries(a.rollups).map(b=>{let[c,{aggregation:d}]=b;return`${G(a,{value:`limited.${c}`,aggregation:d})} as ${c}`}).join(", ")},`}
${I(a)}`,d=b.orderBy.join(", "),{fillFrom:e,fillTo:f,interval:g}=D(a),h=a.summaryOnly&&b.skipOrderByForSummary?"":a.summaryOnly?`ORDER BY ${d}`:`ORDER BY ${d} WITH FILL FROM ${e} TO ${f} STEP ${g}`,i=a=>a.replace(/^\n/,"").replace(/\n\s*$/,"\n");return`
WITH
  grouped as (
${i(b.groupedBodySql)}  ),
  limited as (
${i(b.limitedBodySql)}  )
${c.replace(/^\n/,"")}
FROM limited
${h.replace(/^\n/,"")}
`}function F(a,b){let{value:c,persecondDivisor:d,percentSumExpression:e,percentOverClause:f}=b;return"persecond"===a?`${c} / ${d}`:"percent"===a?`100 * ${c} / (sum(${e}) OVER (${f}))`:c}function G(a,b){let{granularity:d}=a,{value:e,aggregation:f}=b;return F(f,{value:e,persecondDivisor:(0,c.f)(d)/1e3,percentSumExpression:e,percentOverClause:"PARTITION BY timestamp"})}function H(a,b){let{expression:c,ifExpression:d}=b,e=a.aggregation;if(["sum","persecond","percent"].includes(e))return(0,m._)({agg:"sum",ifExpression:d,expression:c});if("min"===e||"max"===e||"avg"===e)return(0,m._)({agg:e,ifExpression:d,expression:c});if("stddev"===e)return(0,m._)({agg:"stddevSamp",ifExpression:d,expression:c});if("unique"===e)throw Error("unique aggregation is not supported in gauge tables");let f=r[e];if(void 0===f)throw Error(`Unsupported aggregation: ${e}`);return(0,m._)({agg:"quantileTDigest",percentile:f,ifExpression:d,expression:c})}function I(a){let{rollups:b,startTime:c,endTime:d}=a,e=arguments.length>1&&void 0!==arguments[1]?arguments[1]:"limited";return Object.entries(b).map(a=>{let[b,f]=a;return`${F(f.aggregation,{value:`${e}.summary_${b}`,persecondDivisor:(d.getTime()-c.getTime())/1e3,percentSumExpression:`${e}.${b}`,percentOverClause:""})} as summary_${b}`}).join(", ")}function J(a){let{rollups:b}=a,{rollupNames:c=Object.keys(b),partitionBy:d=[],valueExpression:e=a=>a,timestampExpression:f="timestamp",aliasPrefix:g="summary_",columnSeparator:h=",\n  "}=arguments.length>1&&void 0!==arguments[1]?arguments[1]:{},i=d.length>0?`PARTITION BY ${d.join(", ")}`:"";return c.map(a=>`argMax(${e(a)}, ${f}) OVER (${i}) AS ${g}${a}`).join(h)}function K(a){let b=arguments.length>1&&void 0!==arguments[1]?arguments[1]:"32";return{threads:b,startTime:(0,m.Y)(a.startTime),endTime:(0,m.Y)(a.endTime),ownerId:a.scope.ownerId,projectIds:"project"===a.scope.type?a.scope.projectIds.join(","):void 0,excludeProjectIds:a.excludedProjectIds?.join(",")}}function L(a){return{startTime:M(a.startTime),endTime:M(a.endTime),ownerId:a.scope.ownerId,projectIds:"project"===a.scope.type?a.scope.projectIds:[],excludeProjectIds:a.excludedProjectIds??[]}}function M(a){let b=a.toISOString().replace("T"," ").replace("Z","");return b.length>23?b.slice(0,23):b}function N(a,b){return{name:a,derivationSql:`CASE WHEN ${b} THEN 1 ELSE NULL END`}}function O(a,b){if(b.has(a))return!0;let c=o.$[a];return!!c&&(!!((0,o.R)(c)&&b.has(c.joinField))||!!(R(c)&&c.dependencies?.every(a=>b.has(a))))}function P(a,b){if("count"===a||b.has(a))return!0;let c=o.w[a];return!!(c&&(0,o.Q)(c)&&c.dependencies?.every(a=>b.has(a)))}function Q(a,b,c){let d=function(a,b){let c=new Set;for(let d of[...(0,n.k)(a),...Object.values(a.rollups).flatMap(a=>a.dimensions?.map(a=>(0,g.j)(a))??[])])O(d,b)||c.add(d);for(let d of(0,n.Z)(a))P(d,b)||c.add(d);return[...c]}(b,c);if(0===d.length)return;let e=[...Object.entries(f.v).filter(b=>{let[d,e]=b;return e.events.includes(a)&&O(d,c)}).map(a=>{let[b]=a;return b}),...Object.entries(f.L).filter(b=>{let[d,e]=b;return e.events.includes(a)&&P(d,c)}).map(a=>{let[b]=a;return b})];throw new h.i(`cacheTags queries do not support: ${d.join(", ")}. Compatible fields: ${e.join(", ")}`)}function R(a){return null!=a&&"object"==typeof a&&"derivation"in a}function S(a,b){let{scope:c}=a,{dimensions:d,dimensionInfo:e,derivationContext:f,preferOnClause:g=!1,joinLeftTableAlias:h}=b,i=[],j=[],k=[],l=[],m=new Set,n=new Set,o=[];for(let a of d)!function a(b){if(m.has(b))return;if(n.has(b)){let a=o.indexOf(b),c=[...o.slice(a),b].join(" -> ");throw Error(`Circular dimension dependency detected: ${c}`)}n.add(b),o.push(b);let c=e[b];if(R(c))for(let b of c.dependencies??[])b in e&&a(b);o.pop(),n.delete(b),m.add(b),l.push(b)}(a);for(let a of l){let b=e[a];if(R(b)){let c=function(a,b){if("function"==typeof a.derivation){if(void 0===f)throw Error(`Missing derivation context for derived dimension '${b}'`);return a.derivation(f)}return a.derivation}(b,a);j.push(a),i.push({alias:a,expression:c,rawExpression:`${c} as ${a}`});continue}if(null!=b&&"object"==typeof b&&"table"in b&&"joinField"in b){let d=`(${b.table(c)})`,e=`${a}_table`;i.push({alias:e,expression:d,rawExpression:`${e} as ${d}`});let f=h?`${h}.${b.joinField}`:b.joinField,j=b.joinOnTableField??`${e}.${b.joinField}`,l=!!(g&&(b.joinOnTableField||h));k.push(l?`LEFT JOIN ${a}_table ON ${f} = ${j}`:`LEFT JOIN ${a}_table USING ${b.joinField}`)}}return{withExpressions:i,aliases:j,joinClause:k.join("\n    ")}}function T(){for(var a=arguments.length,b=Array(a),c=0;c<a;c++)b[c]=arguments[c];let d=b.filter(a=>a&&""!==a.trim());return d.length>0?`WHERE ${d.map(a=>`(${a})`).join(" AND ")}`:""}function U(a){return"aliasOf"in a}function V(a){return"derivation"in a}var W=class{constructor(a){this.tinybirdDatasource=a.tinybirdDatasource,this.tinybirdMaterialization=a.tinybirdMaterialization,this.tinybirdPipe=a.tinybirdPipe,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event=a.event,this.dimensions=a.dimensions,this.measurements=a.measurements,this.aggregations=a.aggregations,this.retention=a.retention,this.granularity=a.granularity,this.granuleSize=a.granuleSize,this.dataStart=a.dataStart,this.endpointFilterSql=a.endpointFilterSql,this.extraCanServe=a.extraCanServe||(()=>!0),this.datasourceColumnNames=a.datasourceColumnNames||{},this.isVirtualDatasource=a.isVirtualDatasource||!1,this.renameColumnNames=Object.fromEntries(Object.entries(a.renameColumnNames||{}).filter(a=>{let[b,c]=a;return this.dimensions.includes(b)||this.dimensions.includes(c)||this.measurements.some(a=>a.name===b)||this.measurements.some(a=>a.name===c)})),this.dataFilterSql=a.dataFilterSql,this.materializationWithSql=a.materializationWithSql,this.includeP50InDatasource=a.includeP50InDatasource??!0,this.uniqueDimensions=a.uniqueDimensions??[],this.sharedWith=a.sharedWith}canServe(a){if(this.event!==a.event)return!1;let b=Object.values(a.rollups).map(a=>a.measure),d=Object.values(a.rollups).map(a=>a.aggregation),e=this.measurements.map(a=>a.name);if(!b.every(a=>e.includes(a))||!d.every(a=>this.aggregations.includes(a)))return!1;let f=Object.values(a.rollups).filter(a=>"unique"===a.aggregation);if(f.length>0&&!f.every(a=>this.findUniqueDimension(a.dimensions)))return!1;let g=Object.values(this.renameColumnNames||{}),h=[...this.dimensions,...g,"projectId","projectName"];return!(!(0,n.k)(a).every(a=>h.includes(a))||a.endTime.getTime()-a.startTime.getTime()<(0,c.f)(this.granularity)||(0,c.f)(a.granularity)%(0,c.f)(this.granularity)!=0||a.startTime<(0,l.f)(new Date,this.retention))&&(!this.dataStart||!(a.startTime<this.dataStart))&&!!this.extraCanServe(a)}buildQuery(a){let{outputGroupings:b,rollups:c,orderBy:d}=C(a,{defaultOrderingRollup:{measure:"count",aggregation:"sum"},includeOrderingRollupInSummaryTail:!1}),e=Object.values(a.rollups).some(a=>a.filter),f=function(a,b){let{groupBy:c}=a,d=new Set(y({groupBy:c}));return b.filter(a=>!d.has(a)).some(a=>(0,h.w)(a))}(a,this.dimensions)||e,g=(0,n.k)(a,{includeRollup:!1}),i=A(a),{withExpressions:j,joinClause:k}=S(a,{dimensions:g,dimensionInfo:o.$,derivationContext:{query:a,timeBucketExpression:i},preferOnClause:!0});!a.queryContext?.hasSecurityPlus&&g.includes("botCategory")&&j.push({alias:"botCategory",expression:"if(botVerified NOT IN ('', 'skip'), botCategory, if(botCategory != '', 'unknown', ''))",rawExpression:"if(botVerified NOT IN ('', 'skip'), botCategory, if(botCategory != '', 'unknown', '')) as botCategory"});let l=`
    ${j.length>0?`WITH ${j.map(a=>a.rawExpression).join(",\n      ")}`:""}
    SELECT
      ${i?`${i} AS timestamp,`:""}
      ${a.groupBy.map(a=>`${a}, `).join("")}
      ${Object.entries(c).map(a=>{let[b,c]=a;return f?`${this.initialAggregate(c,"MergeState")} as ${b}`:`${this.valueColumn(c)} as ${b}`}).join(",\n      ")}
    FROM _ aggregated
    ${k}
    ${T(a.filter?(0,m.U)(a.filter):null,a.whereSql)}
    ${0===b.length||!f?"":`GROUP BY ${[...i&&a.summaryOnly?["timestamp"]:[],...b.map(a=>a.executionRef)].join(", ")}`}
  `,p=w({...a,rollups:c},{baseTable:"grouped",aggregationFunction:(a,b)=>this.aggregationFunction(a,b)}),q=E(a,{groupedBodySql:l,limitedBodySql:p,outputGroupings:b,orderBy:d});return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:q,params:K(a)}}valueColumn(a){if("unique"===a.aggregation)return this.getUniqueColumnName(a.dimensions);if("count"===a.measure)switch(a.aggregation){case"sum":case"persecond":case"percent":return"count";default:return"1"}let b=this.measurements.find(b=>b.name===a.measure);if(!b)throw Error(`No measure info for ${a.measure}. Likely a table config error.`);let c=U(b)?b.aliasOf:b.columnPrefix??b.name;switch(a.aggregation){case"sum":case"persecond":case"percent":return`${c}Sum`;case"avg":return`${c}Avg`;case"min":return`${c}Min`;case"max":return`${c}Max`;case"p50":case"p75":case"p90":case"p95":case"p99":return`${c}Quantiles`;case"stddev":return`${c}StdDev`;default:return""}}aggregationFunction(a,b){if("finalizeAggregation"===b)switch(a.aggregation){case"sum":case"persecond":case"percent":case"max":case"min":return"";case"unique":case"avg":case"p50":case"p75":case"p90":case"p95":case"p99":case"stddev":return"finalizeAggregation"}if("count"===a.measure)switch(a.aggregation){case"sum":case"persecond":case"percent":return"sum";case"unique":return`uniq${b}`;default:return"max"}switch(a.aggregation){case"sum":case"persecond":case"percent":return"sum";case"avg":return`avg${b}`;case"min":case"max":return a.aggregation;case"p50":case"p75":case"p90":case"p95":case"p99":return`quantileTDigest${b}(${r[a.aggregation]})`;case"stddev":return`stddevSamp${b}`;case"unique":return`uniq${b}`;default:return""}}initialAggregate(a,b){let c=a.filter?(0,m.U)(a.filter):void 0;if("count"===a.measure)switch(a.aggregation){case"sum":case"persecond":case"percent":return(0,m._)({agg:"sum",ifExpression:c,expression:this.valueColumn(a)});case"unique":return(0,m._)({agg:"uniq",type:b,ifExpression:c,expression:this.getUniqueColumnName(a.dimensions)});default:return(0,m._)({agg:"max",ifExpression:c,expression:this.valueColumn(a)})}switch(a.aggregation){case"sum":case"persecond":case"percent":return(0,m._)({agg:"sum",ifExpression:c,expression:this.valueColumn(a)});case"avg":return(0,m._)({agg:"avg",type:b,ifExpression:c,expression:this.valueColumn(a)});case"min":case"max":{let b=this.valueColumn(a);return(0,m._)({agg:a.aggregation,ifExpression:c?`(${c}) AND ${b} >= 0`:`${b} >= 0`,expression:`toNullable(${b})`})}case"p50":case"p75":case"p90":case"p95":case"p99":return(0,m._)({agg:"quantileTDigest",percentile:r[a.aggregation],type:b,ifExpression:c,expression:this.valueColumn(a)});case"stddev":return(0,m._)({agg:"stddevSamp",type:b,ifExpression:c,expression:this.valueColumn(a)});case"unique":return(0,m._)({agg:"uniq",type:b,ifExpression:c,expression:this.getUniqueColumnName(a.dimensions)});default:return""}}findUniqueDimension(a){return this.uniqueDimensions.find(b=>a?.length===1&&a[0]===b.dimension)}getUniqueColumnName(a){let b=this.findUniqueDimension(a);if(!b)throw Error(`No unique column configured for dimensions: ${JSON.stringify(a)}`);return b.columnName}sumStorageType(a){return"Int32"===a?"Int64":"Float32"===a?"Float64":a}buildSchemas(){let a=[];if(this.tinybirdPipe&&!this.isVirtualDatasource){let b=[...this.measurements.filter(a=>"count"!==a.name).filter(a=>!U(a)).map(a=>{let b=V(a)?a.derivation:String(this.datasourceColumnNames[a.name]||a.name),c=o.w[a.name].storageType,d=String(a.columnPrefix??a.name),e=this.includeP50InDatasource?"0.5, 0.75, 0.9, 0.95, 0.99":"0.75, 0.9, 0.95, 0.99",f=V(a)&&a.ifCondition?a.ifCondition:`${b} >= 0`;return`
        sumSimpleState(CAST(max2(${b}, 0) as ${c})) as ${d}Sum,
        coalesce(minSimpleStateIf(CAST(${b} as Nullable(${c})), ${f}), -1) as ${d}Min,
        coalesce(maxSimpleStateIf(CAST(${b} as Nullable(${c})), ${f}), -1) as ${d}Max,
        avgStateIf(CAST(${b} as ${c}), ${f}) as ${d}Avg,
        quantilesTDigestStateIf(${e})(CAST(${b} as ${c}), ${f}) as ${d}Quantiles,
        stddevSampStateIf(CAST(${b} as ${c}), ${f}) as ${d}StdDev`}),...this.uniqueDimensions.map(a=>`
        uniqState(${this.datasourceColumnNames[a.dimension]||a.dimension}) as ${a.columnName}`)],c=["projectId",...this.dimensions.filter(a=>(0,o.u)(o.$[a])).filter(a=>!(0,o.R)(o.$[a])).map(a=>a)];a.push({filename:`pipes/${this.tinybirdPipe}.pipe`,contents:`
NODE materialization
SQL >
    ${this.materializationWithSql?`WITH ${this.materializationWithSql}
    `:""}SELECT
        CAST(toStartOfInterval(timestamp, ${(0,m.W)(this.granularity)}) as DateTime('UTC')) as timestamp,
        ${c.map(a=>`${this.datasourceColumnNames[a]||a} as ${a},
        `).join("")}
        count() as count${b.length>0?`,${b.join(",")}`:""}

    FROM ${this.tinybirdDatasource}${this.dataFilterSql?`
    WHERE ${this.dataFilterSql}`:""}
    GROUP BY projectId, timestamp${this.dimensions.filter(a=>!(0,o.R)(o.$[a])).map(a=>`, ${a}`).join("")}

TYPE MATERIALIZED
DATASOURCE ${this.tinybirdMaterialization}`})}if(this.tinybirdMaterialization&&!this.isVirtualDatasource){let b=[...this.measurements.filter(a=>"count"!==a.name).filter(a=>!U(a)).map(a=>{let b=o.w[a.name].storageType,c=a.columnPrefix??a.name,d=this.includeP50InDatasource?"0.5, 0.75, 0.9, 0.95, 0.99":"0.75, 0.9, 0.95, 0.99";return`
  ${c}Sum SimpleAggregateFunction(sum, ${this.sumStorageType(b)}),
  ${c}Min SimpleAggregateFunction(min, ${b}),
  ${c}Max SimpleAggregateFunction(max, ${b}),
  ${c}Avg AggregateFunction(avg, ${b}),
  ${c}Quantiles AggregateFunction(quantilesTDigest(${d}), ${b}),
  ${c}StdDev AggregateFunction(stddevSamp, ${b})`}),...this.uniqueDimensions.map(a=>`
  ${a.columnName} AggregateFunction(uniq, ${a.storageType??"String"})`)];a.push({filename:`datasources/${this.tinybirdMaterialization}.datasource`,contents:`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >
  timestamp DateTime('UTC'),
  projectId String,
  ${this.dimensions.map(a=>({dimension:a,info:o.$[a]})).filter(a=>(0,o.u)(a.info)).map(a=>{let{dimension:b,info:c}=a;return`${b} ${c.storageType},`}).join("\n  ")}

  count UInt64${b.length>0?`,${b.join(",")}`:""}

ENGINE SummingMergeTree
ENGINE_PARTITION_KEY toYYYYMM(timestamp)
ENGINE_SORTING_KEY projectId, timestamp${this.dimensions.map(a=>`, ${a}`).join("")}
ENGINE_TTL timestamp + ${(0,m.W)(this.retention)}
${this.granuleSize?`SETTINGS index_granularity = ${this.granuleSize}`:""}${this.sharedWith&&this.sharedWith.length>0?`
SHARED_WITH >
    ${this.sharedWith.join("\n    ")}`:""}
`})}return this.tinybirdEndpoint&&a.push({filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}
SELECT *${this.renameColumnNames&&Object.keys(this.renameColumnNames).length?` EXCEPT (${Object.keys(this.renameColumnNames).join(", ")}), ${Object.entries(this.renameColumnNames).map(a=>{let[b,c]=a;return`${c} as ${b}`}).join(", ")}`:""}
FROM ${this.tinybirdMaterialization}
WHERE ${["timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}",u("projectIds","ownerId"),this.isVirtualDatasource&&this.dataFilterSql,this.endpointFilterSql].filter(Boolean).join("\n  AND ")}
`}),a}};function X(a){var b,c;let d=C(a,{defaultOrderingRollup:{measure:"count",aggregation:"sum"}}),{groupBySqlParts:e,executionGroupBy:f,outputGroupings:g}=d,i={...a,groupBy:f},j=e.map(a=>({groupedExpression:s(a.groupExpression),part:a})).filter(a=>{let{groupedExpression:b,part:c}=a;return b!==c.sqlAlias}).map(a=>{let{groupedExpression:b,part:c}=a;return{alias:c.sqlAlias,expression:b,rawExpression:`${b} as ${c.sqlAlias}`}}),k=i.filter?(0,m.U)(i.filter):null,l=A(i),p=[...e.filter(a=>!a.isJoinedDimension).map(a=>a.sqlAlias),...l?["timestamp"]:[]],q=(0,n.k)(i),t=q.filter(a=>{let b=o.$[a];return b&&(0,o.R)(b)}).length>1,{withExpressions:u,aliases:v,joinClause:x}=S(i,{dimensions:q,dimensionInfo:o.$,derivationContext:{query:i,timeBucketExpression:l},preferOnClause:t,joinLeftTableAlias:t?"raw":void 0}),{withExpressions:y,aliases:z,requiresPreparedCte:B}=function(a,b){let{timeBucketExpression:c}=b,d=[],e=[],f=!1;for(let b of(0,n.Z)(a)){let g,i=o.w[b];if(!(0,o.Q)(i)||(0,h.$)(a))continue;let j=i.derivation;g="function"==typeof j?j({query:a,timeBucketExpression:c}):j;let k=`${g} as ${b}`;e.push(b),d.push({alias:b,expression:g,rawExpression:k}),g.toUpperCase().includes("PARTITION BY")&&(f=!0)}return{withExpressions:d,aliases:e,requiresPreparedCte:f}}(i,{timeBucketExpression:l}),E=[],H=[];for(let a of(B&&(E.push(...j),H.push(...j.map(a=>a.alias))),E.push(...y),H.push(...z),E.push(...u),v))H.includes(a)||H.push(a);!i.queryContext?.hasSecurityPlus&&q.includes("botCategory")&&E.push({alias:"botCategory",expression:"if(botVerified != '', botCategory, if(botCategory != '', 'unknown', ''))",rawExpression:"if(botVerified != '', botCategory, if(botCategory != '', 'unknown', '')) as botCategory"});let J=e.map(a=>{let b=s(a.groupExpression);return a.isJoinedDimension?`any(${a.sqlAlias}) as ${a.sqlAlias}`:B||b===a.sqlAlias?a.sqlAlias:`${b} as ${a.sqlAlias}`}),{rollups:K,orderBy:L}=d,M=T(k,i.whereSql);if(b=i,c=B,"single_pass"===b.limitRanking&&b.summaryOnly&&!c)return function(a,b){let{withExpressions:c,groupBySqlParts:d,joinClause:e,whereClauseSql:f,orderBy:g}=b,h=new Map(c.map(a=>[a.alias,a])),i=new Set(d.map(a=>a.sqlAlias)),j=new Map,k=[];for(let[a,b]of d.entries()){if(b.isJoinedDimension)continue;let c=b.singlePassGroupExpression??b.groupExpression,d=s(c,!0),e=h.get(b.sqlAlias),f=e&&s(c)===b.sqlAlias?e.expression:d,g=`_gb_${a}`;j.set(b.sqlAlias,g),k.push({alias:g,expression:f,rawExpression:`${f} as ${g}`})}let l=[...c.filter(a=>!i.has(a.alias)).map(a=>a.rawExpression),...k.map(a=>a.rawExpression)],n=d.filter(a=>!a.isJoinedDimension).map(a=>j.get(a.sqlAlias)??a.sqlAlias),o=[l.length>0?`WITH ${l.join(",\n      ")}`:"","SELECT",`  ${[...d.map(a=>`toNullable(${a.isJoinedDimension?`any(${a.sqlAlias})`:j.get(a.sqlAlias)??a.sqlAlias}) as ${(0,m.a)(a.groupByRef)}`),...Object.entries(a.rollups).map(b=>{let[c,d]=b,e=Y(d,{kind:null}),f="percent"===d.aggregation&&0===a.groupBy.length?"100":F(d.aggregation,{value:e,persecondDivisor:(a.endTime.getTime()-a.startTime.getTime())/1e3,percentSumExpression:e,percentOverClause:""});return`${f} as summary_${c}`})].join(",\n  ")}`,"FROM _ raw",e,f,0===n.length?"":`GROUP BY ${n.join(", ")}`,a.groupBy.length>0?`ORDER BY ${g.map(a=>{let b=d.find(b=>b.sqlAlias===a);return b?(0,m.a)(b.isJoinedDimension?b.sqlAlias:j.get(b.sqlAlias)??b.sqlAlias):a}).join(", ")}`:"",a.groupBy.length>0?`LIMIT ${a.limit}`:""];return`
${o.filter(a=>""!==a.trim()).join("\n")}
`}({...i,rollups:K},{withExpressions:E,groupBySqlParts:e,joinClause:x,whereClauseSql:M,orderBy:L});let{fillFrom:N,fillTo:O,interval:P}=D(i),Q=E.map(a=>a.rawExpression);return`
WITH${B?`
  prepared as (${Q.length>0?`
  WITH ${Q.join(",\n      ")}`:"\n"}
  SELECT
    *${H.length>0?`,
    ${H.join(",\n    ")}`:""}
  FROM _ raw
  ${x}
  ${M}
  ),
`:""}
  grouped as (
  ${B?"":Q.length>0?`WITH ${Q.join(",\n      ")}`:""}
  SELECT
    ${l?`${l} AS timestamp,`:""}
    ${J.map(a=>`${a}, `).join("")}
    ${Object.entries(K).map(a=>{let[b,c]=a;return`${function(a){let{kind:b,...c}=a;return Y(c,{kind:b})}({...c,kind:"State"})} AS ${b}`}).join(",\n    ")}
  FROM ${B?"prepared":"_"} raw
  ${B?"":`${x}
  ${M}`}${0===p.length?"":`
    GROUP BY ${p.join(", ")}`}
  ),
  limited as (${w({...i,rollups:K},{baseTable:"grouped",aggregationFunction:(a,b)=>{if("finalizeAggregation"===b)return"finalizeAggregation";if("count"===a.measure)switch(a.aggregation){case"sum":case"persecond":case"percent":if(a.filter)return`countIf${b}`;return`count${b}`;case"unique":if(a.filter)return`uniqIf${b}`;return`uniq${b}`;default:return`avg${b}`}switch(a.aggregation){case"sum":case"persecond":case"percent":return`sumIf${b}`;case"avg":return`avgIf${b}`;case"min":case"max":return`${a.aggregation}If${b}`;case"p50":case"p75":case"p90":case"p95":case"p99":return`quantileTDigestIf${b}(${r[a.aggregation]})`;case"stddev":return`stddevSampIf${b}`;case"unique":if(a.filter)return`uniqIf${b}`;return`uniq${b}`;default:return a.aggregation}}})})
SELECT ${g.map(a=>`${a.selectSql},`).join("")}
${i.summaryOnly?"":`${Object.entries(i.rollups).map(a=>{let[b,{aggregation:c}]=a;return`${G(i,{value:`limited.${b}`,aggregation:c})} as ${b}`}).join(",\n  ")},`}
${I(i)}
FROM limited
${i.summaryOnly?`ORDER BY ${L.join(", ")}`:`ORDER BY ${L.join(", ")} WITH FILL FROM ${N} TO ${O} STEP ${P}`}
`}function Y(a,b){let{measure:c,aggregation:d,dimensions:e,filter:f}=a,{kind:g}=b,h=g??"",i=f?(0,m.U)(f):null;if("count"===c)switch(d){case"sum":case"persecond":case"percent":return i?`countIf${h}(${i})`:`count${h}()`;case"unique":return Z({kind:g,dimensions:e,filterSql:i});default:return g?`initializeAggregation('avg${g}', 1)`:"avg(1)"}let j=o.w[c],k="none"===j.missingValuePolicy?"1":(0,o.Q)(j)&&j.dependencies?j.dependencies.map(a=>`${a} >= 0`).join(" AND "):`${c} >= 0`,l=`${k}${i?` AND (${i})`:""}`;switch(d){case"sum":case"persecond":case"percent":return`sumIf${h}(${c}, ${l})`;case"avg":return`avgIf${h}(toNullable(${c}), ${l})`;case"min":case"max":return`${d}If${h}(toNullable(${c}), ${l})`;case"p50":case"p75":case"p90":case"p95":case"p99":return`quantileTDigestIf${h}(${r[d]})(toNullable(${c}), ${l})`;case"stddev":return`stddevSampIf${h}(toNullable(${c}), ${l})`;case"unique":return Z({kind:g,dimensions:e,filterSql:i});default:return""}}function Z(a){let{kind:b,dimensions:c,filterSql:d}=a,e=b??"";return d?`uniqIf${e}(${c?.join(", ")}, ${d})`:`uniq${e}(${c?.join(", ")})`}var $=class{constructor(a){this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdPipe=a.tinybirdPipe,this.tinybirdMaterialization=a.tinybirdMaterialization,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event=a.event,this.retention=a.retention,this.sharedWith=a.sharedWith}canServe(a){return a.event===this.event}buildQuery(a){let b=X(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:K(a)}}eventCountPerDayQuery(){return`
        WITH
          1 + if(toLastDayOfMonth(day) < today(), toLastDayOfMonth(day), today()) - if(toStartOfMonth(day) > toDate(min(timestamp)), toStartOfMonth(day), toDate(min(timestamp))) as daysInMonth
        SELECT '${this.event}' as event, YYYYMMDDToDate(1 + toYYYYMM(timestamp) * 100) as day, (count() / daysInMonth) :: UInt64 as eventCount
        FROM ${this.tinybirdMaterialization}
        GROUP BY ALL
        HAVING day >= toDate(min(timestamp))
        ORDER BY day ASC WITH FILL TO today() INTERPOLATE (event, eventCount)
    `}buildEdgeSchemas(a,b){let c=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >${b}
ENGINE "MergeTree"
ENGINE_PARTITION_KEY "toYYYYMM(timestamp)"
ENGINE_SORTING_KEY projectId, toStartOfHour(timestamp), environment, route
ENGINE_TTL toDateTime(timestamp) + ${(0,m.W)(this.retention)}${this.sharedWith&&this.sharedWith.length>0?`
SHARED_WITH >
    ${this.sharedWith.join("\n    ")}`:""}
`,d=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}

SELECT *, fotInBytes as ingress_bytes, fotOutBytes as egress_bytes
FROM ${this.tinybirdMaterialization}
WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND ${u("projectIds","ownerId")}
`;return[{filename:`pipes/${this.tinybirdPipe}_v2.pipe`,contents:a},{filename:`datasources/${this.tinybirdMaterialization}.datasource`,contents:c},{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:d}]}},_=`toLowCardinality(getSubcolumn(data_json, 'environment')) AS environment,
          route,
          toLowCardinality(
              if(
                  isNotNull(getSubcolumn(data_json, 'clientRequestMethod')),
                  assumeNotNull(getSubcolumn(data_json, 'clientRequestMethod')),
                  if(
                      length(clientRequestPathGroups) > 0,
                      clientRequestPathGroups[1][2],
                      'POST'
                  )
              )
          ) AS requestMethod,
          if(
              isNotNull(getSubcolumn(data_json, 'clientRequestHost')),
              assumeNotNull(getSubcolumn(data_json, 'clientRequestHost')),
              if(
                  length(clientRequestPathGroups) > 0,
                  clientRequestPathGroups[1][4],
                  ''
              )
          ) AS requestHostname,
          if(
              length(clientRequestPathGroups) > 0,
              coalesce(clientRequestPathGroups[1][5], getSubcolumn(data_json, 'clientRequestPath')),
              getSubcolumn(data_json, 'clientRequestPath')
          ) AS requestPath,
          getSubcolumn(data_json, 'clientRequestReferer') AS referrerUrl,
          domain(getSubcolumn(data_json, 'clientRequestReferer')) AS referrerHostname,
          getSubcolumn(data_json, 'responseStatus')::Int16 AS httpStatus,
          '' AS clientIp,
          getSubcolumn(data_json, 'clientRequestUserAgent') AS clientUserAgent,
          toLowCardinality(getSubcolumn(data_json, 'vercelRegion')) AS edgeNetworkRegion,
          toLowCardinality(getSubcolumn(data_json, 'computeRegion')) AS functionRegion,`,aa=`if(
              isNotNull(getSubcolumn(data_json, 'n1mc')),
              assumeNotNull(getSubcolumn(data_json, 'n1mc')),
              0
          )::UInt8 AS n1mc,
          if(
              isNotNull(getSubcolumn(data_json, 'concurrency')),
              assumeNotNull(getSubcolumn(data_json, 'concurrency')),
              1
          )::UInt16 AS concurrency,
          if(
              isNotNull(getSubcolumn(data_json, 'timeToHandler')),
              assumeNotNull(getSubcolumn(data_json, 'timeToHandler')),
              -1
          )::Int32 AS timeToHandler,
          if(
              isNotNull(getSubcolumn(data_json, 'isAdditionalRequest')),
              assumeNotNull(getSubcolumn(data_json, 'isAdditionalRequest')),
              0
          )::UInt8 AS isAdditionalRequest,
          if(
              isNotNull(getSubcolumn(data_json, 'maxConcurrency')),
              assumeNotNull(getSubcolumn(data_json, 'maxConcurrency')),
              1
          )::UInt16 AS maxConcurrency`,ab=class extends ${buildSchemas(){let a=`
      NODE materialization
      SQL >
          WITH
          JSONExtract(data, 'Tuple (
              clientRequestPath String,
              sourceName String,
              projectId String,
              deploymentId String,
              deploymentPlan String,
              bridgeVersion String,
              memorySizeMb Int64,
              maxMemoryUsed Int64,
              invocationId String,
              instanceId String,
              startType String,
              errorCategory String,
              functionName Nullable(String),
              vercelId String,
              environment String,
              clientRequestMethod Nullable(String),
              clientRequestHost Nullable(String),
              clientRequestReferer String,
              responseStatus Int64,
              clientRequestUserAgent String,
              vercelRegion String,
              computeRegion String,
              ingressBytes Int64,
              egressBytes Int64,
              cpuTimeMicroseconds Int64,
              wallTimeMicroseconds Nullable(Int64),
              waitUntilDurationMs Nullable(Int64),
              newCpuTime Nullable(Int64),
              newCpuTimeInit Nullable(Int64),
              throttledDuration Nullable(Int64),
              throttledDurationInit Nullable(Int64),
              timeToFirstByteMs Int64,
              n1mc Nullable(Bool),
              concurrency Nullable(Int64),
              timeToHandler Nullable(Int64),
              isAdditionalRequest Nullable(Bool),
              maxConcurrency Nullable(Int64),
              clientDisconnected Nullable(Bool),
              timeoutAfterFullResponse Nullable(Bool),
              invocationType String,
              cause String,
              runtime String
          )') AS data_json,
          extractAllGroups(getSubcolumn(data_json, 'clientRequestPath'), '^/([^/]+)/([^/]+)/([^/]+)/([^/]+)(/.*)?$') AS clientRequestPathGroups,
          getSubcolumn(data_json, 'sourceName') as sourcePath,
          if(startsWith(sourcePath,'/'), sourcePath, concat('/', sourcePath)) as normalizedSourcePath,
          replaceRegexpOne(normalizedSourcePath, '/_next/data/([^/]+)/', '/_next/data/[buildId]/') as source_norm,
          replaceRegexpAll(source_norm, '(.rsc|.prefetch)$', '') as route
      SELECT
          at AS timestamp,
          getSubcolumn(data_json, 'projectId') AS projectId,
          getSubcolumn(data_json, 'deploymentId') AS deploymentId,
          toLowCardinality(getSubcolumn(data_json, 'deploymentPlan')) AS deploymentPlan,
          toLowCardinality(getSubcolumn(data_json, 'bridgeVersion')) AS bridgeVersion,
          toLowCardinality(getSubcolumn(data_json, 'memorySizeMb'))::Int32 AS provisionedMemoryMb,
          getSubcolumn(data_json, 'maxMemoryUsed')::Int32 AS maxMemoryUsed,
          getSubcolumn(data_json, 'invocationId') AS invocationId,
          getSubcolumn(data_json, 'instanceId') AS instanceId,
          toLowCardinality(getSubcolumn(data_json, 'startType')) AS functionStartType,
          toLowCardinality(getSubcolumn(data_json, 'errorCategory')) AS errorCode,
          if(isNotNull(getSubcolumn(data_json, 'functionName')), 'lambda', 'cf') as provider,
          splitByString('::', getSubcolumn(data_json, 'vercelId'))[-1] AS requestId,
          ${_}
          getSubcolumn(data_json, 'ingressBytes')::Int32 AS fotInBytes,
          getSubcolumn(data_json, 'egressBytes')::Int32 AS fotOutBytes,
          ceiling(getSubcolumn(data_json, 'cpuTimeMicroseconds')::Float32 / 50000)::Int32 AS edgeFunctionExecutionUnits,
          (getSubcolumn(data_json, 'cpuTimeMicroseconds') / 1000)::Float32 AS functionCpuTimeMs,
          if(
              isNotNull(getSubcolumn(data_json, 'wallTimeMicroseconds')),
              assumeNotNull(getSubcolumn(data_json, 'wallTimeMicroseconds')) / 1000,
              -1
          )::Float32 AS functionWallTimeMs,
          if(
              isNotNull(getSubcolumn(data_json, 'waitUntilDurationMs')),
              assumeNotNull(getSubcolumn(data_json, 'waitUntilDurationMs')),
              -1
          )::Int32 AS waitUntilDurationMs,
          if(
              isNotNull(getSubcolumn(data_json, 'newCpuTime')),
              assumeNotNull(getSubcolumn(data_json, 'newCpuTime')),
              -1
          )::Int32 AS cpuTimeNewMs,
          if(
              isNotNull(getSubcolumn(data_json, 'newCpuTimeInit')),
              assumeNotNull(getSubcolumn(data_json, 'newCpuTimeInit')),
              -1
          )::Int32 AS cpuTimeNewInitMs,
          if(
              isNotNull(getSubcolumn(data_json, 'throttledDuration')),
              assumeNotNull(getSubcolumn(data_json, 'throttledDuration')),
              -1
          )::Int32 AS cpuThrottleMs,
          if(
              isNotNull(getSubcolumn(data_json, 'throttledDurationInit')),
              assumeNotNull(getSubcolumn(data_json, 'throttledDurationInit')),
              -1
          )::Int32 AS cpuThrottleInitMs,
          getSubcolumn(data_json, 'timeToFirstByteMs')::Float32 AS ttfbMs,
          toLowCardinality(
            multiIf(
              endsWith(sourcePath, '.rsc'),
              'rsc',
              endsWith(sourcePath, '.prefetch'),
              'prefetch',
              'default'
            )
          ) as invocationType,
          assumeNotNull(getSubcolumn(data_json, 'functionName')) AS functionName,
          ${aa},
          if(
              isNotNull(getSubcolumn(data_json, 'clientDisconnected')),
              assumeNotNull(getSubcolumn(data_json, 'clientDisconnected')),
              0
          )::UInt8 AS clientDisconnected,
          if(
              isNotNull(getSubcolumn(data_json, 'timeoutAfterFullResponse')),
              assumeNotNull(getSubcolumn(data_json, 'timeoutAfterFullResponse')),
              0
          )::UInt8 AS timeoutAfterFullResponse
      FROM Vercel_Shared.hfi_usage_facts_edge_worker_response
    WHERE timestamp >= '2025-04-16 08:00:00' AND
    (getSubcolumn(data_json, 'invocationType') = 'edge-function' OR (getSubcolumn(data_json, 'cause') = 'function' AND getSubcolumn(data_json, 'runtime') = 'edge'))

TYPE MATERIALIZED
DATASOURCE ${this.tinybirdMaterialization}
    `,b=`
    -- Dimensions
    timestamp DateTime('UTC'),
    projectId String,
    provider LowCardinality(String) DEFAULT '',
    deploymentPlan LowCardinality(String) DEFAULT '',
    bridgeVersion LowCardinality(String) DEFAULT '',
    invocationId String DEFAULT '',
    instanceId String DEFAULT '',
    provisionedMemoryMb Int32 DEFAULT -1,
    maxMemoryUsed Int32 DEFAULT -1,
    functionStartType LowCardinality(String) DEFAULT '',
    errorCode LowCardinality(String) DEFAULT '',
    deploymentId String,
    requestId String,
    environment LowCardinality(String),
    route String,
    requestMethod LowCardinality(String),
    requestHostname String,
    requestPath String,
    referrerUrl String,
    referrerHostname String,
    httpStatus Int16,
    clientIp String,
    clientUserAgent String,
    edgeNetworkRegion LowCardinality(String),
    functionRegion LowCardinality(String),

    -- Measures
    fotInBytes Int32,
    fotOutBytes Int32,
    edgeFunctionExecutionUnits Int32,
    functionCpuTimeMs Float32,
    functionWallTimeMs Float32,
    ttfbMs Float32,
    cpuTimeNewMs Int32 DEFAULT -1,
    cpuTimeNewInitMs Int32 DEFAULT -1,
    cpuThrottleMs Int32 DEFAULT -1,
    cpuThrottleInitMs Int32 DEFAULT -1,
    waitUntilDurationMs Int32 DEFAULT -1,

    invocationType LowCardinality(String) DEFAULT '',
    functionName String DEFAULT '',
    n1mc UInt8 DEFAULT 0,
    timeToHandler Int32 DEFAULT -1,
    isAdditionalRequest UInt8 DEFAULT 0,
    concurrency UInt16 DEFAULT 1,
    maxConcurrency UInt16 DEFAULT 1,
    clientDisconnected UInt8 DEFAULT 0,
    timeoutAfterFullResponse UInt8 DEFAULT 0
`;return this.buildEdgeSchemas(a,b)}},ac=class extends ${buildSchemas(){let a=`
      NODE materialization
      SQL >
          WITH
          JSONExtract(data, 'Tuple (
              clientRequestPath String,
              sourceName String,
              projectId String,
              deploymentId String,
              vercelId String,
              environment String,
              clientRequestMethod Nullable(String),
              clientRequestHost Nullable(String),
              clientRequestReferer String,
              responseStatus Int64,
              clientRequestUserAgent String,
              vercelRegion String,
              computeRegion String,
              ingressBytes Int64,
              egressBytes Int64,
              cpuTimeMicroseconds Int64,
              wallTimeMicroseconds Nullable(Int64),
              middlewareAction String,
              middlewareActionTarget String,
              timeToFirstByteMs Int64,
              functionName String,
              n1mc Nullable(Bool),
              concurrency Nullable(Int64),
              timeToHandler Nullable(Int64),
              isAdditionalRequest Nullable(Bool),
              maxConcurrency Nullable(Int64),
              invocationType String
          )') AS data_json,
          extractAllGroups(getSubcolumn(data_json, 'clientRequestPath'), '^/([^/]+)/([^/]+)/([^/]+)/([^/]+)(/.*)?$') AS clientRequestPathGroups,
          getSubcolumn(data_json, 'sourceName') as sourcePath,
          if(startsWith(sourcePath,'/'), sourcePath, concat('/', sourcePath)) as normalizedSourcePath,
          replaceRegexpOne(normalizedSourcePath, '/_next/data/([^/]+)/', '/_next/data/[buildId]/') as source_norm,
          replaceRegexpAll(source_norm, '(.rsc|.prefetch)$', '') as route
      SELECT
          at AS timestamp,
          getSubcolumn(data_json, 'projectId') AS projectId,
          getSubcolumn(data_json, 'deploymentId') AS deploymentId,
          splitByString('::', getSubcolumn(data_json, 'vercelId'))[-1] AS requestId,
          ${_}
          getSubcolumn(data_json, 'ingressBytes')::Int32 AS fotInBytes,
          getSubcolumn(data_json, 'egressBytes')::Int32 AS fotOutBytes,
          (getSubcolumn(data_json, 'cpuTimeMicroseconds') / 1000)::Float32 AS functionCpuTimeMs,
          if(
              isNotNull(getSubcolumn(data_json, 'wallTimeMicroseconds')),
              assumeNotNull(getSubcolumn(data_json, 'wallTimeMicroseconds')) / 1000,
              -1
          )::Float32 AS functionWallTimeMs,
          toLowCardinality(getSubcolumn(data_json, 'middlewareAction')) AS middlewareAction,
          getSubcolumn(data_json, 'middlewareActionTarget') AS middlewareActionTarget,
          getSubcolumn(data_json, 'timeToFirstByteMs')::Float32 AS ttfbMs,
          getSubcolumn(data_json, 'functionName') AS functionName,
          ${aa}
      FROM Vercel_Shared.hfi_usage_facts_edge_worker_response
      WHERE timestamp >= '2025-04-16 08:00:00' AND getSubcolumn(data_json, 'invocationType') = 'middleware'

TYPE MATERIALIZED
DATASOURCE ${this.tinybirdMaterialization}
      `,b=`
    -- Dimensions
    timestamp DateTime('UTC'),
    projectId String,
    deploymentId String,
    requestId String,
    environment LowCardinality(String),
    route String,
    requestMethod LowCardinality(String),
    requestHostname String,
    requestPath String,
    referrerUrl String,
    referrerHostname String,
    httpStatus Int16 DEFAULT 200,
    clientIp String,
    clientUserAgent String,
    edgeNetworkRegion LowCardinality(String),
    functionRegion LowCardinality(String),

    middlewareAction LowCardinality(String) DEFAULT '',
    middlewareActionTarget String DEFAULT '',

    -- Measures
    fotInBytes Int32,
    fotOutBytes Int32,
    functionCpuTimeMs Float32,
    functionWallTimeMs Float32,
    ttfbMs Float32,

    sourceName String DEFAULT '',
    functionName String DEFAULT '',
    n1mc UInt8 DEFAULT 0,
    timeToHandler Int32 DEFAULT -1,
    isAdditionalRequest UInt8 DEFAULT 0,
    concurrency UInt16 DEFAULT 1,
    maxConcurrency UInt16 DEFAULT 1
`;return this.buildEdgeSchemas(a,b)}},ad=class{constructor(a){this.shardCount=32,this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdPipe=a.tinybirdPipe,this.tinybirdMaterialization=a.tinybirdMaterialization,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event=a.event,this.retention=a.retention}canServe(a){return a.event===this.event}buildQuery(a){let b=X(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:K(a)}}eventCountPerDayQuery(){return`
        WITH
          1 + if(toLastDayOfMonth(day) < today(), toLastDayOfMonth(day), today()) - if(toStartOfMonth(day) > toDate(min(timestamp)), toStartOfMonth(day), toDate(min(timestamp))) as daysInMonth
        SELECT '${this.event}' as event, YYYYMMDDToDate(1 + toYYYYMM(timestamp) * 100) as day, (count() / daysInMonth) :: UInt64 as eventCount
        FROM function_execution_raw_v1
        WHERE cause = 'middleware'
        GROUP BY ALL
        HAVING day >= toDate(min(timestamp))
        ORDER BY day ASC WITH FILL TO today() INTERPOLATE (event, eventCount)
    `}eventUsage(a){return`
        SELECT
          ownerId,
          projectId,
          toStartOfInterval(timestamp, ${a}) as timestamp,
          '${this.event}' as eventType,
          count() as count
        FROM function_execution_raw_v1
        ANY LEFT JOIN (SELECT * FROM Vercel_Shared.projects_by_project_id__v1 FINAL) USING projectId
        WHERE timestamp = toStartOfFifteenMinutes(now() - ${a})
        AND cause = 'middleware'
        GROUP BY ALL
    `}buildSchemas(){return[{filename:"endpoints/ep_middleware_invocations_raw_v2.pipe",contents:`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}

SELECT * except requestPath,
      maxMemoryUsed as peakMemoryMb,
      requestDurationMs as durationMs,
      statusCode as httpStatus,
      requestHost as requestHostname,
      referer as referrerUrl,
      vercelRegion as edgeNetworkRegion,
      lambdaRegion as functionRegion,
      publicIp as clientIp,
      userAgent as clientUserAgent,
      if(startType = '', 'hot', startType) as functionStartType, -- Backfilled edge functions with empty startType
      if(requestPath = '', '/', requestPath) as requestPath, -- should be fixed in MV

      billedDurationMs as duration_ms, -- needed for gbhr calculations
      lambdaMemorySize as provisioned_memory_mb, -- needed for gbhr calculations
      lambdaMemorySize as provisionedMemoryMb, -- legacy name
      newCpuTime as functionCpuTimeMs,
      newCpuTimeInit as functionCpuTimeInitMs,
      timeToFirstByte as ttfbMs,
      throttledDuration as cpuThrottleMs,
      egressBytes as fotOutBytes,
      ingressBytes as fotInBytes,
      egressBytes as egress_bytes, -- legacy name for total calculation
      ingressBytes as ingress_bytes

FROM function_execution_raw_v1
WHERE
  cause = 'middleware' AND
  timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND ${u("projectIds","ownerId")}
`}]}},ae=a.i(1667062),af=class{constructor(a){this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event=a.event,this.retention=a.retention,this.dimensions=a.dimensions,this.measurements=a.measurements,this.aggregations=a.aggregations,this.granularity=a.granularity,this.includeDefaultTraffic=a.includeDefaultTraffic??!0}canServe(a){if(a.event!==this.event)return!1;let b=Object.values(a.rollups).map(a=>a.measure),d=Object.values(a.rollups).map(a=>a.aggregation);return!(!b.every(a=>this.measurements.includes(a))||!d.every(a=>this.aggregations.includes(a))||!(0,n.k)(a).every(a=>this.dimensions.includes(a))||(0,c.f)(a.granularity)%(0,c.f)(this.granularity)!=0||a.startTime<(0,l.f)(new Date,this.retention)||Object.values(a.rollups).some(a=>a.filter))}buildQuery(a){let{outputGroupings:b,orderBy:c}=C(a,{orderByMode:"group_first"}),e=(0,n.k)(a).map(a=>({dimension:a,info:o.$[a]})).filter(a=>(0,o.R)(a.info)),f=[];f.push(...e.map(b=>{let{dimension:c,info:d}=b;return`${c}_table as (${d.table(a.scope)})`}));let g=`
    ${f.length>0?`WITH ${f.join(",\n      ")}`:""}
    SELECT
      ${a.summaryOnly?"":`toStartOfInterval(timestamp, ${(0,m.W)(a.granularity)}) as timestamp,`}
      ${a.groupBy.map(a=>`${a},`).join("")}
      ${Object.entries(a.rollups).map(a=>{let[b]=a;return`countMergeState(total) AS ${b}`}).join(",\n      ")}
    FROM ${this.tinybirdEndpoint}
    ${e.map(a=>{let{dimension:b,info:c}=a;return`ANY LEFT JOIN ${b}_table USING ${c.joinField}`}).join("\n    ")}
    ${T(a.filter?(0,m.U)(a.filter):null,a.whereSql)}
    ${0===b.length?"":`GROUP BY ${b.map(a=>a.executionRef).join(", ")}`}
  `,h=w(a,{baseTable:"grouped",aggregationFunction:(a,b)=>"finalizeAggregation"===b?"finalizeAggregation":`count${b}`}),i=`SELECT ${b.map(a=>`${a.selectSql},`).join("")}
${a.summaryOnly?"":`${Object.entries(a.rollups).map(a=>{let[b]=a;return`summary_${b}`}).join(", ")},`}
${Object.entries(a.rollups).map(a=>{let[b]=a;return`${b}, summary_${b}`}).join(", ")}`,j=E(a,{groupedBodySql:g,limitedBodySql:h,outputGroupings:b,orderBy:c,finalSelectOverride:i,skipOrderByForSummary:!0}),k=x(a),l=(0,ae.f)(a.endTime,a.startTime)>(0,d.default)("2h")||k?"16":"8";return{sql:j,tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,params:K(a,l)}}buildSchemas(){var a,b;let c=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 2)) }}

SELECT
  timestamp,
  projectId,
  host as requestHostname,
  public_ip as clientIp,
  finalizeAggregation(public_ip_country) as clientIpCountry,
  finalizeAggregation(asn_name) as asnName,
  finalizeAggregation(asn_id) as asnId,
  ja4 as clientJa4Digest,
  if(rule = 'managed_bot_filter', 'managed_bot_protection', rule) as wafRuleId,
  action as wafAction,
  request_path as requestPath,
  target_path as route,
  dc as edgeNetworkRegion,
  user_agent as clientUserAgent,
  cnt as total
FROM Vercel_Firewall.internal_firewall_actions
-- ANY ensures that any hostname is only matched to one project, and is never double-counted
LEFT ANY JOIN ${(a="ownerId",`(
      SELECT DISTINCT domain as requestHostname, parentProjectId as projectId FROM Vercel_Shared.domain_by_parent_project_id_v1
      WHERE requestedAt >= {{ DateTime(startTime, required=True) }}
       AND ownerId = {{ String(${a}, required=True) }}
       AND ${u("projectIds",a)}
      LIMIT 1 BY requestHostname
    )`)} USING requestHostname
WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND wafAction in ('deny', 'challenge', 'challenge-solved', 'challenge-failed', 'log', 'redirect', 'bypass', 'rate-limit')
  -- We need this filter (in addition to the join)
  AND requestHostname IN ${(b="ownerId",`(
      WITH parentProjectId as projectId
      SELECT domain FROM Vercel_Shared.domain_by_parent_project_id_v1
      WHERE requestedAt >= {{ DateTime(startTime, required=True) }}
       AND ownerId = {{ String(${b}, required=True) }}
       AND ${u("projectIds",b)}
    )`)}${this.includeDefaultTraffic?`
UNION ALL
SELECT
  timestamp,
  project_id as projectId,
  request_hostname as requestHostname,
  client_ip as clientIp,
  client_ip_country as clientIpCountry,
  asn as asnName,
  asn_id as asnId,
  ja4_digest as clientJa4Digest,
  if(waf_rule_id = 'managed_bot_filter', 'managed_bot_protection', waf_rule_id) as wafRuleId,
  if(waf_action = '', 'allow', waf_action) as wafAction,
  request_path as requestPath,
  route,
  edge_region as edgeNetworkRegion,
  client_user_agent as clientUserAgent,
  initializeAggregation('countState', 1) as total
FROM proxy_response_raw
WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND ${u("projectIds","ownerId")}
  AND owner_id = {{ String(ownerId, required=True) }}
  AND path_type != 'background_func' -- match the subset of data in 'incomingRequest'
  AND waf_rule_id == '' -- Only include "default traffic" which was not blocked by the WAF
`:""}`;return[{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:c}]}},ag=class{constructor(a){this.shardCount=96,this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdPipePrefix=a.tinybirdPipePrefix,this.tinybirdPipeVersion=a.tinybirdPipeVersion,this.tinybirdMaterialization=a.tinybirdMaterialization,this.tinybirdMaterializationVersion=a.tinybirdMaterializationVersion,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event=a.event,this.retention=a.retention,this.sharedWith=a.sharedWith}get tagsEndpoint(){return`${this.tinybirdEndpoint}_tags`}isTagsQuery(a){return a.groupBy?.includes("cacheTags")??!1}canServe(a){return a.event===this.event}buildQuery(a){let b=X(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.isTagsQuery(a)?this.tagsEndpoint:this.tinybirdEndpoint,sql:b,params:K(a)}}eventCountPerDayQuery(){return`
        SELECT '${this.event}' as event, YYYYMMDDToDate(toYYYYMMDD(timestamp)) as day, count() as eventCount
        FROM ${this.tinybirdMaterialization}
        GROUP BY ALL
    `}eventUsage(a){return`
        SELECT
          ownerId,
          project_id as projectId,
          toStartOfInterval(timestamp, ${a}) as timestamp,
          '${this.event}' as eventType,
          count() as count
        FROM ${this.tinybirdMaterialization}
        ANY LEFT JOIN (SELECT * FROM Vercel_Shared.projects_by_project_id__v1 FINAL) USING projectId
        WHERE {% if defined(time_bucket) %}
          timestamp = toStartOfFifteenMinutes(parseDateTimeBestEffort({{ String(time_bucket) }}))
        {% else %}
          timestamp = toStartOfFifteenMinutes(now() - ${a})
        {% end %}
          AND waf_action NOT IN ('deny', 'challenge', 'rate_limit')
        GROUP BY ALL
    `}buildSchemas(){let a=`
VERSION ${this.tinybirdPipeVersion}

NODE materialization
SQL >
    WITH
        JSONExtract(data, 'Tuple (
            projectId String,
            targetPath String,
            requestPath String,
            ownerId String,
            deploymentId String,
            vercelId String,
            deploymentEnvironment LowCardinality(String),
            locationRedacted String,
            redirectLocation String,
            pathType LowCardinality(String),
            pathTypeVariant LowCardinality(String),
            serverAction String,
            requestMethod LowCardinality(String),
            requestHost String,
            httpReferer String,
            responseStatus Int16,
            errorDetails LowCardinality(String),
            vercelRegion LowCardinality(String),
            isrShieldRegion LowCardinality(String),
            vercelCache LowCardinality(String),
            cacheHitState LowCardinality(String),
            cacheHitLevel LowCardinality(String),
            publicIp String,
            publicIpCountry String,
            httpUserAgent String,
            ja4Digest String,
            asnName String,
            asnId String,
            skewDeploymentId String,
            wafAction String,
            wafRuleId String,
            blobStoreId String,
            skewDeploymentSkipReason String,
            contentType String,
            botName String,
            botCategory String,
            botVerified String,
            externalRewriteTargetHost String,
            externalRewriteTargetPath String,
            resolvedDynamicPath String,
            ingressBytes String,
            egressBytes String,
            routeCpuDurationMs String,
            isrShieldReadBytes String,
            isrShieldWriteBytes String,
            vdcReadUnits String,
            vdcWriteUnits String,
            blobEgressBytes String,
            externalRewriteConnectMs String,
            externalRewriteDnsMs String,
            microfrontendsResponseReason LowCardinality(String),
            microfrontendsMatchedPath String,
            microfrontendsDefaultAppDeploymentId String,
            microfrontendsDefaultAppProjectId String,
            service String,
            signatureAgent String,
            httpAccept String,
            cacheTags String,
            cacheReason String,
            pprState String,
            triggeringTag String,
            isPrefetchRequest Bool
            )'
        ) AS data_json,
        getSubcolumn(data_json, 'targetPath') as raw_source_path,
        getSubcolumn(data_json, 'requestPath') as raw_request_path,
        cutQueryString(raw_request_path) as cut_request_path,
        if(
            startsWith(raw_source_path, '/'), raw_source_path, concat('/', raw_source_path)
        ) as source_path,
        if(
            startsWith(cut_request_path, '/'), cut_request_path, concat('/', cut_request_path)
        ) as request_path,
        if(
            path_type == 'external',
            request_path,
            replaceRegexpOne(source_path, '/_next/data/([^/]+)/', '/_next/data/[buildId]/')
        ) as source_path_normalized
    SELECT
        at as timestamp,
        getSubcolumn(data_json, 'projectId') as project_id,
        getSubcolumn(data_json, 'ownerId') as owner_id,
        getSubcolumn(data_json, 'deploymentId') as deployment_id,
        splitByString('::', getSubcolumn(data_json, 'vercelId'))[-1] AS request_id,
        getSubcolumn(data_json, 'deploymentEnvironment')::LowCardinality(String) as environment,
        getSubcolumn(data_json, 'locationRedacted') as location_redacted,
        getSubcolumn(data_json, 'redirectLocation') as redirect_location,
        getSubcolumn(data_json, 'pathType')::LowCardinality(String) as path_type,
        getSubcolumn(data_json, 'pathTypeVariant')::LowCardinality(String) as path_type_variant,
        replaceRegexpAll(source_path_normalized, '(\\.rsc|\\.prefetch)$', '') as route,
        getSubcolumn(data_json, 'serverAction') as server_action,
        getSubcolumn(data_json, 'requestMethod')::LowCardinality(String) as request_method,
        getSubcolumn(data_json, 'requestHost') as request_hostname,
        request_path,
        extractKeyValuePairs(
            left(queryString(decodeURLComponent(getSubcolumn(data_json, 'requestPath'))), 256), '=', '&'
        ) as request_search_params,
        getSubcolumn(data_json, 'httpReferer') as referrer_url,
        domain(referrer_url) as referrer_hostname,
        getSubcolumn(data_json, 'responseStatus')::Int16 as http_status,
        getSubcolumn(data_json, 'errorDetails')::LowCardinality(String) as error_code,
        getSubcolumn(data_json, 'vercelRegion')::LowCardinality(String) as edge_region,
        getSubcolumn(data_json, 'isrShieldRegion')::LowCardinality(String) as isr_shield_region,
        getSubcolumn(data_json, 'vercelCache')::LowCardinality(String) as cache,
        getSubcolumn(data_json, 'cacheHitState')::LowCardinality(String) as hit_state,
        getSubcolumn(data_json, 'cacheHitLevel')::LowCardinality(String) as hit_level,
        getSubcolumn(data_json, 'publicIp') as client_ip,
        getSubcolumn(data_json, 'publicIpCountry') as client_ip_country,
        getSubcolumn(data_json, 'httpUserAgent') as client_user_agent,
        getSubcolumn(data_json, 'ja4Digest') as ja4_digest,
        getSubcolumn(data_json, 'asnName') as asn,
        getSubcolumn(data_json, 'asnId') as asn_id,
        if(getSubcolumn(data_json, 'skewDeploymentId') != '', 'active', 'inactive') as skew_protection,
        if(
            getSubcolumn(data_json, 'wafAction') != '', getSubcolumn(data_json, 'wafAction'), 'allow'
        ) as waf_action,
        getSubcolumn(data_json, 'wafRuleId') as waf_rule_id,
        getSubcolumn(data_json, 'blobStoreId') as store_id,
        getSubcolumn(data_json, 'skewDeploymentSkipReason') as skew_deployment_skip_reason,
        getSubcolumn(data_json, 'contentType') as content_type,
        getSubcolumn(data_json, 'botName') as bot_name,
        getSubcolumn(data_json, 'botCategory') as bot_category,
        getSubcolumn(data_json, 'botVerified') as bot_verified,
        getSubcolumn(data_json, 'signatureAgent') as signature_agent,
        getSubcolumn(data_json, 'httpAccept') as http_accept,
        getSubcolumn(data_json, 'cacheReason') as cache_reason,
        getSubcolumn(data_json, 'pprState') as ppr_state,
        getSubcolumn(data_json, 'triggeringTag') as triggering_tag,
        getSubcolumn(data_json, 'externalRewriteTargetHost') as external_rewrite_target_host,
        getSubcolumn(data_json, 'externalRewriteTargetPath') as external_rewrite_target_path,
        getSubcolumn(data_json, 'resolvedDynamicPath') as resolved_dynamic_path,
        getSubcolumn(data_json, 'microfrontendsResponseReason') as microfrontends_response_reason,
        getSubcolumn(data_json, 'microfrontendsMatchedPath') as microfrontends_matched_path,
        getSubcolumn(data_json, 'microfrontendsDefaultAppDeploymentId') as microfrontends_default_app_deployment_id,
        getSubcolumn(data_json, 'microfrontendsDefaultAppProjectId') as microfrontends_default_app_project_id,
        getSubcolumn(data_json, 'service') as service,
        if(getSubcolumn(data_json, 'isPrefetchRequest'), 'true', 'false')::LowCardinality(String) as is_prefetch_request,
        if(
            getSubcolumn(data_json, 'cacheTags') != '',
            splitByChar(',', getSubcolumn(data_json, 'cacheTags')),
            []
        ) as cache_tags,
        -- Measures
        if(
            (getSubcolumn(data_json, 'ingressBytes') != '')
            AND error_code NOT IN ('DEPLOYMENT_BLOCKED', 'DEPLOYMENT_PAUSED')
            AND path_type != 'background_func',
            toInt32OrDefault(getSubcolumn(data_json, 'ingressBytes'), -1::Int32),
            -1::Int32
        )::Int32 as fdt_in_bytes,
        if(
            (getSubcolumn(data_json, 'egressBytes') != '')
            AND (error_code NOT IN ('DEPLOYMENT_BLOCKED', 'DEPLOYMENT_PAUSED'))
            AND (path_type != 'background_func'),
            toInt32OrDefault(getSubcolumn(data_json, 'egressBytes'), -1::Int32),
            -1::Int32
        )::Int32 as fdt_out_bytes,
        toFloat32OrDefault(getSubcolumn(data_json, 'routeCpuDurationMs'), -1::Float32) as duration_ms,
        toInt32OrDefault(
            getSubcolumn(data_json, 'isrShieldReadBytes'), -1::Int32
        ) as isr_shield_read_bytes,
        toInt32OrDefault(
            getSubcolumn(data_json, 'isrShieldWriteBytes'), -1::Int32
        ) as isr_shield_write_bytes,
        toInt32OrDefault(getSubcolumn(data_json, 'vdcReadUnits'), -1::Int32) as vdc_read_units,
        toInt32OrDefault(getSubcolumn(data_json, 'vdcWriteUnits'), -1::Int32) as vdc_write_units,
        toInt64OrDefault(getSubcolumn(data_json, 'blobEgressBytes'), -1::Int64) as bdt_out_bytes,
        toFloat32OrDefault(
            getSubcolumn(data_json, 'externalRewriteConnectMs'), -1::Float32
        ) as external_rewrite_connect_ms,
        toFloat32OrDefault(
            getSubcolumn(data_json, 'externalRewriteDnsMs'), -1::Float32
        ) as external_rewrite_dns_ms
    FROM Vercel_Shared.hfi_usage_facts_proxy_response
    WHERE name = 'PROXY_RESPONSE'

TYPE MATERIALIZED
DATASOURCE ${this.tinybirdMaterialization}`,b=`
VERSION ${this.tinybirdMaterializationVersion}

${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >
    -- Dimensions
    timestamp DateTime('UTC'),
    owner_id String DEFAULT '',
    project_id String,
    deployment_id String,
    request_id String,
    environment LowCardinality(String),
    location_redacted String,
    path_type LowCardinality(String),
    path_type_variant LowCardinality(String),
    route String,
    server_action String,
    request_method LowCardinality(String),
    request_hostname String,
    request_path String,
    request_search_params Map(String, String),
    referrer_url String,
    referrer_hostname String,
    http_status Int16,
    error_code LowCardinality(String),
    client_ip String,
    client_ip_country LowCardinality(String),
    client_user_agent String,
    ja4_digest String DEFAULT '',
    asn String,
    asn_id String,
    cache LowCardinality(String),
    hit_state LowCardinality(String),
    hit_level LowCardinality(String),
    edge_region LowCardinality(String),
    isr_shield_region LowCardinality(String) DEFAULT '',
    skew_protection LowCardinality(String) DEFAULT '',
    waf_action LowCardinality(String) DEFAULT '',
    waf_rule_id String DEFAULT '',
    store_id String DEFAULT '',
    skew_deployment_skip_reason LowCardinality(String) DEFAULT '',
    content_type LowCardinality(String) DEFAULT '',
    bot_name LowCardinality(String) DEFAULT '',
    bot_category LowCardinality(String) DEFAULT '',
    bot_verified LowCardinality(String) DEFAULT '',
    signature_agent String DEFAULT '',
    http_accept String DEFAULT '',
    cache_reason LowCardinality(String) DEFAULT '',
    ppr_state LowCardinality(String) DEFAULT '',
    triggering_tag String DEFAULT '',
    external_rewrite_target_host String DEFAULT '',
    external_rewrite_target_path String DEFAULT '',
    resolved_dynamic_path String DEFAULT '',
    redirect_location String DEFAULT '',
    microfrontends_response_reason LowCardinality(String) DEFAULT '',
    microfrontends_matched_path String DEFAULT '',
    microfrontends_default_app_deployment_id String DEFAULT '',
    microfrontends_default_app_project_id String DEFAULT '',
    service String DEFAULT '',
    is_prefetch_request LowCardinality(String) DEFAULT '',
    cache_tags Array(String) DEFAULT [],
    -- Measures
    fdt_in_bytes Int32,
    fdt_out_bytes Int32,
    isr_shield_read_bytes Int32 DEFAULT -1,
    isr_shield_write_bytes Int32 DEFAULT -1,
    vdc_read_units Int32 DEFAULT -1,
    vdc_write_units Int32 DEFAULT -1,
    bdt_out_bytes Int64 DEFAULT -1, -- Blob Data Transfer Out Bytes
    duration_ms Float32,
    external_rewrite_connect_ms Float32 DEFAULT -1,
    external_rewrite_dns_ms Float32 DEFAULT -1

ENGINE "MergeTree"
ENGINE_PARTITION_KEY "toYYYYMMDD(timestamp)"
ENGINE_SORTING_KEY project_id, toStartOfHour(timestamp), environment, path_type, route
ENGINE_TTL toDateTime(timestamp) + ${(0,m.W)(this.retention)}${this.sharedWith&&this.sharedWith.length>0?`
SHARED_WITH >
    ${this.sharedWith.join("\n    ")}`:""}
`,c=a=>{let{cacheTagsExpression:b,tagsOnlyFilter:c}=a;return`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}
SELECT
    timestamp,
    project_id,
    deployment_id,
    request_id,
    environment,
    location_redacted as locationRedacted,
    redirect_location as redirectLocation,
    path_type,
    route,
    server_action,
    request_method,
    request_hostname,
    request_path,
    request_search_params,
    referrer_url,
    referrer_hostname,
    http_status,
    error_code,
    client_ip,
    client_ip_country,
    client_user_agent,
    asn,
    asn_id,
    cache,
    hit_state,
    hit_level,
    edge_region,
    fdt_in_bytes as request_bytes,
    -1 as response_bytes,
    fdt_out_bytes as response_body_bytes,
    if(path_type = 'background_func', -1, fdt_in_bytes) as fdt_in_bytes, -- FDT was miscounted for background func before this date. Can be removed after Nov 14th, 2024
    if(path_type = 'background_func', -1, fdt_out_bytes) as fdt_out_bytes,
    duration_ms,
    project_id as projectId,
    deployment_id as deploymentId,
    request_id as requestId,
    path_type as pathType,
    path_type_variant as pathTypeVariant,
    request_method as requestMethod,
    request_hostname as requestHostname,
    request_path as requestPath,
    referrer_url as referrerUrl,
    referrer_hostname as referrerHostname,
    http_status as httpStatus,
    error_code as errorCode,
    client_ip as clientIp,
    client_ip_country as clientIpCountry,
    client_user_agent as clientUserAgent,
    ja4_digest as clientJa4Digest,
    bot_name as botName,
    if(bot_verified = 'skip', '', bot_verified) as botVerified,
    bot_category as botCategory,
    signature_agent as signatureAgent,
    http_accept as httpAccept,
    content_type as contentType,
    triggering_tag as triggeringTag,
    ${b} as cacheTags,
    cache_reason as cacheReason,
    ppr_state as pprState,
    asn as asnName,
    asn_id as asnId,
    cache as cacheResult,
    hit_state as cacheHitState,
    hit_level as cacheHitLevel,
    edge_region as edgeNetworkRegion,
    isr_shield_region as isrShieldRegion, -- Deprecated, prefer isrCacheRegion
    isr_shield_region as isrCacheRegion,
    skew_protection as skewProtection,
    if(waf_action = '', 'allow', waf_action) as wafAction,
    if(waf_rule_id = 'managed_bot_filter', 'managed_bot_protection', waf_rule_id) as wafRuleId,
    fdt_in_bytes as fdtInBytes,
    fdt_out_bytes as fdtOutBytes,
    external_rewrite_connect_ms as externalRewriteConnectMs,
    external_rewrite_dns_ms as externalRewriteDnsMs,
    external_rewrite_target_host as rewriteDestinationHostname, -- Deprecated, prefer externalRewriteTargetHost
    external_rewrite_target_host as externalRewriteTargetHost,
    external_rewrite_target_path as externalRewriteTargetPath,
    resolved_dynamic_path as resolvedDynamicPath,
    microfrontends_response_reason as microfrontendsResponseReason,
    microfrontends_matched_path as microfrontendsMatchedPath,
    microfrontends_default_app_deployment_id as microfrontendsDefaultAppDeploymentId,
    microfrontends_default_app_project_id as microfrontendsDefaultAppProjectId,
    service,
    is_prefetch_request as isPrefetchRequest,
    -- Legacy bandwidth
    fdtInBytes as requestBytes,
    fdtOutBytes as responseBodyBytes,
    isr_shield_read_bytes as isrShieldReadBytes,
    isr_shield_write_bytes as isrShieldWriteBytes,
    vdc_read_units as vdcReadUnits, -- Deprecated, prefer isrReadUnits
    vdc_read_units as isrReadUnits,
    vdc_write_units as vdcWriteUnits, -- Deprecated, prefer isrWriteUnits
    vdc_write_units as isrWriteUnits,
    bot_category_legacy as botCategoryLegacy, -- Deprecated, temporary
    duration_ms as requestDurationMs,
    server_action as serverActionName
FROM ${this.tinybirdMaterialization}
LEFT ANY JOIN (
  select user_agent as bot_user_agent, categories[1] as bot_category_legacy
  from known_bots
)
on bot_user_agent = client_user_agent
WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND ${u("projectIds","ownerId")}
  AND owner_id = {{ String(ownerId, required=True) }}
  AND path_type != 'background_func'${c}
`},d=c({cacheTagsExpression:"cache_tags",tagsOnlyFilter:""}),e=c({cacheTagsExpression:"arrayJoin(cache_tags)",tagsOnlyFilter:"\n  AND cache_tags != []"});return[{filename:`pipes/${this.tinybirdPipePrefix}.pipe`,contents:a},{filename:`datasources/${this.tinybirdMaterialization}.datasource`,contents:b},{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:d},{filename:`endpoints/${this.tagsEndpoint}.pipe`,contents:e}]}},ah=new Set(["timestamp","projectId","deploymentId","environment","pathType","route","cacheResult","cacheHitState","cacheHitLevel","isrShieldRegion","isrCacheRegion","isrShieldReadBytes","isrReadBytes","isrShieldWriteBytes","isrWriteBytes","isrReadUnits","isrWriteUnits","cacheTags"]),ai=class{constructor(a){this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdDatasource=a.tinybirdDatasource,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event=a.event,this.retention=a.retention}get tagsEndpoint(){return`${this.tinybirdEndpoint}_tags`}isTagsQuery(a){return a.groupBy?.includes("cacheTags")??!1}canServe(a){return a.event===this.event}buildQuery(a){this.isTagsQuery(a)&&Q("isrOperation",a,ah);let b=X(a),c=this.isTagsQuery(a)?this.tagsEndpoint:this.tinybirdEndpoint;return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:c,sql:b,params:K(a)}}buildSchemas(){let a="path_type in ('prerender', 'partial_prerender', 'background_func') and (path_type_variant != 'imgopt_shield_write')",b=this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n"),c=`
${b}
NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}
SELECT
    timestamp,
    project_id as projectId,
    deployment_id as deploymentId,
    request_id as requestId,
    environment,
    path_type as pathType,
    route,
    request_method as requestMethod,
    request_hostname as requestHostname,
    request_path as requestPath,
    referrer_url as referrerUrl,
    referrer_hostname as referrerHostname,
    http_status as httpStatus,
    error_code as errorCode,
    client_ip as clientIp,
    client_ip_country as clientIpCountry,
    client_user_agent as clientUserAgent,
    ja4_digest as clientJa4Digest,
    asn as asnName,
    asn_id as asnId,
    cache as cacheResult,
    hit_state as cacheHitState,
    hit_level as cacheHitLevel,
    edge_region as edgeNetworkRegion,
    isr_shield_region as isrShieldRegion, -- Deprecated, prefer isrCacheRegion
    isr_shield_region as isrCacheRegion,
    skew_protection as skewProtection,
    isr_shield_read_bytes as isrShieldReadBytes, -- Deprecated, prefer isrReadBytes
    isr_shield_read_bytes as isrReadBytes,
    isr_shield_write_bytes as isrShieldWriteBytes, -- Deprecated, prefer isrWriteBytes
    isr_shield_write_bytes as isrWriteBytes,
    vdc_read_units as vdcReadUnits, -- Deprecated, prefer isrReadUnits
    vdc_read_units as isrReadUnits,
    vdc_write_units as vdcWriteUnits, -- Deprecated, prefer isrWriteUnits
    vdc_write_units as isrWriteUnits
FROM ${this.tinybirdDatasource}
WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  -- Only use path_types which are relevant to ISR for performance
  AND ${a}
  AND ${u("projectIds","ownerId")}
`,d=`
${b}
NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}
SELECT
    timestamp,
    project_id as projectId,
    deployment_id as deploymentId,
    environment,
    path_type as pathType,
    route,
    cache as cacheResult,
    hit_state as cacheHitState,
    hit_level as cacheHitLevel,
    isr_shield_region as isrShieldRegion,
    isr_shield_region as isrCacheRegion,
    isr_shield_read_bytes as isrShieldReadBytes,
    isr_shield_read_bytes as isrReadBytes,
    isr_shield_write_bytes as isrShieldWriteBytes,
    isr_shield_write_bytes as isrWriteBytes,
    vdc_read_units as isrReadUnits,
    vdc_write_units as isrWriteUnits,
    arrayJoin(cache_tags) as cacheTags
FROM ${this.tinybirdDatasource}
WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND ${a}
  AND cache_tags != []
  AND ${u("projectIds","ownerId")}
`;return[{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:c},{filename:`endpoints/${this.tagsEndpoint}.pipe`,contents:d}]}},aj=class{constructor(a){this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdMaterialization=a.tinybirdMaterialization,this.tinybirdMaterializationVersion=a.tinybirdMaterializationVersion,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event=a.event,this.retention=a.retention}canServe(a){return a.event===this.event}buildQuery(a){let b=X(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:K(a)}}eventCountPerDayQuery(){return`
        WITH
          1 + if(toLastDayOfMonth(day) < today(), toLastDayOfMonth(day), today()) - if(toStartOfMonth(day) > toDate(min(timestamp)), toStartOfMonth(day), toDate(min(timestamp))) as daysInMonth
        SELECT '${this.event}' as event, YYYYMMDDToDate(1 + toYYYYMM(timestamp) * 100) as day, (count() / daysInMonth) :: UInt64 as eventCount
        FROM ${this.tinybirdMaterialization}
        GROUP BY ALL
        HAVING day >= toDate(min(timestamp))
        ORDER BY day ASC WITH FILL TO today() INTERPOLATE (event, eventCount)
    `}eventUsage(a){return`
        SELECT
          ownerId,
          project_id as projectId,
          toStartOfInterval(timestamp, ${a}) as timestamp,
          '${this.event}' as eventType,
          count() as count
        FROM ${this.tinybirdMaterialization}
        ANY LEFT JOIN (SELECT * FROM Vercel_Shared.projects_by_project_id__v1 FINAL) USING projectId
        WHERE {% if defined(time_bucket) %}
          timestamp = toStartOfFifteenMinutes(parseDateTimeBestEffort({{ String(time_bucket) }}))
        {% else %}
          timestamp = toStartOfFifteenMinutes(now() - ${a})
        {% end %}
          AND request_hostname != 'vercel-workflow.com'
          AND NOT endsWith(request_hostname, '.vercel-workflow.com')
          AND NOT (
            endsWith(request_hostname, '.vercel-queue.com')
            AND match(request_path, '/topic/__([a-z][a-z0-9]*_)?wkf_')
          )
          AND NOT (
            request_hostname = 'api.vercel.com'
            AND (request_path = '/v1/workflow' OR startsWith(request_path, '/v1/workflow/'))
          )
        GROUP BY ALL
    `}buildSchemas(){let a=`
VERSION 1

DESCRIPTION >
    Materialization pipe for outgoing fetch requests from hfi_usage_facts_function_fetch_request.

NODE from_json
SQL >
    WITH
        JSONExtract(data, 'Tuple (
            start String,
            projectId String,
            ownerId String,
            source String,
            edgeType String,
            duration Int64,
            dnsDuration Int64,
            cacheDuration Int64,
            netDuration Int64,
            tlsDuration Int64,
            statusCode Int64,
            method String,
            host String,
            path String,
            search String,
            resolvedIp String,
            fetchType String,
            fetchIdx Int64,
            fetchHost String,
            fetchPath String,
            pathType String,
            requestId String,
            requestApi String,
            lambdaRegion String,
            deploymentId String,
            invocationHost String,
            invocationPath String,
            invocationRoute String,
            unresolved Int64,
            reason String,
            environment String,
            bodyDuration Int64,
            requestTransferBytes Int64,
            responseTransferBytes Int64
        )') AS data_json
    SELECT
        at as timestamp,
        getSubcolumn(data_json, 'start') as real_timestamp,
        getSubcolumn(data_json, 'projectId') as project_id,
        getSubcolumn(data_json, 'ownerId') as owner_id,
        getSubcolumn(data_json, 'source') as source,
        getSubcolumn(data_json, 'edgeType') as edge_type,
        getSubcolumn(data_json, 'duration') as duration,
        getSubcolumn(data_json, 'dnsDuration') as dns_duration,
        getSubcolumn(data_json, 'cacheDuration') as cache_duration,
        getSubcolumn(data_json, 'netDuration') as net_duration,
        getSubcolumn(data_json, 'tlsDuration') as tls_duration,
        getSubcolumn(data_json, 'statusCode') as http_status,
        getSubcolumn(data_json, 'method') as request_method,
        getSubcolumn(data_json, 'host') as request_hostname,
        getSubcolumn(data_json, 'path') as request_path,
        getSubcolumn(data_json, 'search') as request_search_params,
        getSubcolumn(data_json, 'resolvedIp') as request_resolved_ip,
        getSubcolumn(data_json, 'fetchType') as fetch_type,
        getSubcolumn(data_json, 'fetchIdx') as fetch_idx,
        getSubcolumn(data_json, 'fetchHost') as fetch_hostname,
        getSubcolumn(data_json, 'fetchPath') as fetch_path,
        getSubcolumn(data_json, 'pathType') as path_type,
        getSubcolumn(data_json, 'requestId') as request_id,
        getSubcolumn(data_json, 'requestApi') as request_api,
        getSubcolumn(data_json, 'lambdaRegion') as lambda_region,
        getSubcolumn(data_json, 'deploymentId') as deployment_id,
        getSubcolumn(data_json, 'invocationHost') as invocation_host,
        getSubcolumn(data_json, 'invocationPath') as invocation_path,
        getSubcolumn(data_json, 'invocationRoute') as invocation_route,
        getSubcolumn(data_json, 'unresolved') as unresolved,
        getSubcolumn(data_json, 'reason') as reason,
        getSubcolumn(data_json, 'environment') as environment,
        getSubcolumn(data_json, 'bodyDuration') as body_duration,
        getSubcolumn(data_json, 'requestTransferBytes') as request_transfer_bytes,
        getSubcolumn(data_json, 'responseTransferBytes') as response_transfer_bytes
    FROM Vercel_Shared.hfi_usage_facts_function_fetch_request
    WHERE request_hostname != 'localhost' AND request_path != '/v1/traces'

NODE mv_fetch_requests
SQL >
    WITH
        length(real_timestamp) > 10 as has_real_timestamp,
        multiIf(
            from_json.fetch_type = 'fetch-get',
            'cache-get',
            from_json.fetch_type = 'fetch-set',
            'cache-set',
            empty(from_json.fetch_type),
            'origin',
            from_json.fetch_type
        ) as normalised_fetch_type,
        if(
            normalised_fetch_type != 'origin' and notEmpty(from_json.fetch_hostname),
            from_json.fetch_path,
            from_json.request_path
        ) as real_request_path
    select
        coalesce(
            if(has_real_timestamp, parseDateTime64BestEffortOrNull(real_timestamp), null),
            toDateTime64(timestamp - interval duration ms, 3)
        ) as timestamp,
        project_id,
        owner_id,
        toLowCardinality(source) as source,
        toLowCardinality(edge_type) as edge_type,
        toUInt16(duration) duration_ms,
        toUInt16(dns_duration) dns_duration_ms,
        toUInt16(cache_duration) cache_duration_ms,
        toUInt16(net_duration) net_duration_ms,
        toUInt16(tls_duration) tls_duration_ms,
        toInt16(http_status) as http_status,
        toLowCardinality(upper(request_method)) as request_method,
        if(
            normalised_fetch_type != 'origin' and notEmpty(from_json.fetch_hostname),
            from_json.fetch_hostname,
            from_json.request_hostname
        ) as request_hostname,
        multiIf(
            request_hostname = 'api.telegram.org',
            replaceRegexpOne(real_request_path, '(^|/)bot([0-9a-zA-Z]+:[0-9a-zA-Z_-]+)(/|$)', '\\\\1bot***\\\\3'),
            request_hostname IN ('discord.com', 'discordapp.com')
                or endsWith(request_hostname, '.discord.com')
                or endsWith(request_hostname, '.discordapp.com'),
            replaceRegexpOne(
                real_request_path,
                '\\/api\\/(v[0-9]+\\/)?webhooks\\/([^\\/]+)\\/[^\\/]+(\\/?\\/[^\\/]*)?',
                '/api/\\\\1webhooks/\\\\2/***\\\\3'
            ),
            real_request_path
        ) request_path,
        if(
            normalised_fetch_type != 'origin' and notEmpty(fetch_hostname),
            from_json.request_hostname,
            ''
        ) cache_hostname,
        extractKeyValuePairs(left(request_search_params, 256), '=', '&') as request_search_params,
        request_resolved_ip,
        if(
            normalised_fetch_type != 'origin' and notEmpty(fetch_hostname), from_json.request_path, ''
        ) cache_path,
        invocation_host as origin_hostname,
        invocation_path as origin_path,
        replaceRegexpAll(
            replaceRegexpAll(invocation_route, '/_next/data/[^/]+', '/_next/data/[buildId]'),
            '(\\.rsc|\\.prefetch)$',
            ''
        ) as origin_route,
        toLowCardinality(normalised_fetch_type) as fetch_type,
        toUInt16(fetch_idx) as fetch_idx,
        path_type,
        request_id,
        toLowCardinality(request_api) as request_api,
        toLowCardinality(lambda_region) as function_region,
        deployment_id,
        toUInt8(unresolved) as unresolved,
        reason,
        toLowCardinality(environment) as environment,
        if(body_duration > 0, toInt32(body_duration), -1) as body_duration_ms,
        if(request_transfer_bytes >= 0, toInt32(request_transfer_bytes), -1) as request_transfer_bytes,
        if(response_transfer_bytes >= 0, toInt32(response_transfer_bytes), -1) as response_transfer_bytes
    from from_json

TYPE materialized
DATASOURCE ${this.tinybirdMaterialization}
`,b=`
VERSION ${this.tinybirdMaterializationVersion}

${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >
    timestamp DateTime64(3),
    date Date DEFAULT toDate(timestamp),
    project_id String,
    owner_id String DEFAULT '',
    environment LowCardinality(String),
    source LowCardinality(String),
    edge_type LowCardinality(String),
    duration_ms UInt16,
    dns_duration_ms UInt16,
    cache_duration_ms UInt16,
    net_duration_ms UInt16,
    tls_duration_ms UInt16,
    http_status Int16,
    request_method LowCardinality(String),
    request_hostname String,
    request_path String,
    request_resolved_ip String,
    request_search_params Map(String, String) DEFAULT map(),
    cache_hostname String,
    cache_path String,
    origin_hostname String,
    origin_path String,
    origin_route String,
    fetch_type LowCardinality(String),
    fetch_idx UInt16,
    path_type String,
    request_id String,
    request_api LowCardinality(String),
    function_region LowCardinality(String),
    deployment_id String,
    unresolved UInt8 DEFAULT 0,
    reason String DEFAULT '',
    body_duration_ms Int32 DEFAULT -1,
    request_transfer_bytes Int32 DEFAULT -1,
    response_transfer_bytes Int32 DEFAULT -1

ENGINE "MergeTree"
ENGINE_PARTITION_KEY "toYYYYMM(timestamp)"
ENGINE_SORTING_KEY "project_id, toStartOfDay(timestamp), request_hostname, origin_route, request_id"
ENGINE_TTL date + ${(0,m.W)(this.retention)}

SHARED_WITH >
    Vercel_S3_Export
    Vercel_API
    Vercel_Datadog`,c=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}
NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}
SELECT *,
    timestamp,
    project_id as projectId,
    source as source,
    edge_type as edgeType,
    reason as errorCode,
    duration_ms as requestDurationMs,
    http_status as httpStatus,
    -- The method is incorrectly reported for cache-set requests. The originating method will always be GET for cache-sets
    if(fetch_type = 'cache-set', 'GET', request_method) as requestMethod,
    request_hostname as requestHostname,
    request_path as requestPath,
    request_resolved_ip as requestResolvedIp,
    cache_hostname as cacheHostname,
    cache_path as cachePath,
    origin_hostname as originHostname,
    origin_path as originPath,
    origin_route as originRoute,
    fetch_type as fetchType,
    fetch_idx as fetchIndex,
    path_type as pathType,
    request_id as requestId,
    request_api as requestApi,
    function_region as functionRegion,
    deployment_id as deploymentId,
    environment as environment,
    dns_duration_ms as dnsDurationMs,
    cache_duration_ms as cacheDurationMs,
    tls_duration_ms as tlsDurationMs,
    net_duration_ms as netDurationMs,
    body_duration_ms as bodyDurationMs,
    request_transfer_bytes as requestTransferBytes,
    response_transfer_bytes as responseTransferBytes
FROM ${this.tinybirdMaterialization}
WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND ${u("projectIds","ownerId")}
`;return[{filename:"pipes/mv_fetch_requests_ufp.pipe",contents:a},{filename:`datasources/${this.tinybirdMaterialization}.datasource`,contents:b},{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:c}]}},ak=class{constructor(a){this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdPipePrefix=a.tinybirdPipePrefix,this.tinybirdPipeVersion=a.tinybirdPipeVersion,this.tinybirdMaterialization=a.tinybirdMaterialization,this.tinybirdMaterializationVersion=a.tinybirdMaterializationVersion,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event=a.event,this.retention=a.retention}canServe(a){return a.event===this.event}buildQuery(a){let b=X(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:K(a)}}buildSchemas(){return[{filename:"endpoints/ep_serverless_function_invocations_raw_v2.pipe",contents:`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}
SELECT
    *,
    timestamp,
    projectId,
    deploymentId,
    requestId,
    environment,
    pathType,
    replaceRegexpAll(route, '^//+', '/') as route, -- Remove double slashes from the route
    requestMethod,
    requestHost as requestHostname,
    requestPath,
    referer as referrerUrl,
    referrerHostname,
    statusCode as httpStatus,
    errorCategory as errorCode,
    vercelRegion as edgeNetworkRegion,
    lambdaRegion as functionRegion,
    publicIp as clientIp,
    userAgent as clientUserAgent,
    egressBytes as fotOutBytes,
    ingressBytes as fotInBytes,
    ingressBytes as ingress_bytes,
    egressBytes as egress_bytes,
    lambdaMemorySize as provisionedMemoryMb,
    lambdaMemorySize as provisioned_memory_mb, -- legacy name
    maxMemoryUsed as peakMemoryMb,
    lambdaBilledDurationMs as functionDurationMs,
    lambdaBilledDurationMs as duration_ms, -- legacy name
    billedDurationMs,
    if(dispatcher = 'hive', newCpuTime, if(isAdditionalRequest = 0 and totalRequests >= 1, toInt64(newCpuTime / totalRequests), -1)) as functionCpuTimeMs,
    newCpuTimeInit as functionCpuTimeInitMs,
    throttledDuration as concurrencyThrottleMs,
    timeToFirstByte as ttfbMs,
    if(startType = '', 'hot', startType) as functionStartType, -- Backfilled edge functions with empty startType
    dispatcher as functionDispatcher,
    isAdditionalRequest,
    runtime,
    serverActionName
FROM function_execution_raw_v1
WHERE
  cause = 'function'
  AND timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND ${u("projectIds","ownerId")}
`}]}},al=class{constructor(a){this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event="serverlessFunctionBilling",this.dimensions=["status"],this.measurements=a.measurements,this.aggregations=a.aggregations,this.sharedWith=a.sharedWith}canServe(a){return!(a.event!==this.event||"owner"===a.scope.type||"project"===a.scope.type&&a.scope.projectIds.length>1||a.groupBy.some(a=>!(0,n.B)(a,this.event)))}buildQuery(a){let b=X(a),{ownerId:c,projectIds:d,...e}=K(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:{...e,type:this.event,projectId:"project"===a.scope.type?a.scope.projectIds[0]:void 0,excludeProjectIds:a.excludedProjectIds?.join(",")}}}buildSchemas(){let a=[];a.push({filename:"pipes/mv_function_invocation_v2.pipe",contents:`
NODE materialization
SQL >
WITH
    JSONExtract(data, 'Tuple (
        ownerId String,
        projectId String,
        memorySizeMb UInt64,
        billedDurationMs UInt64,
        requestDurationMs Nullable(UInt64),
        status String,
        architecture String,
        environment String
    )') AS data_json
SELECT
    at AS timestamp,
    getSubcolumn(data_json, 'ownerId') AS owner_id,
    getSubcolumn(data_json, 'projectId') AS project_id,
    toUInt16(getSubcolumn(data_json, 'memorySizeMb')) AS provisioned_memory_mb,
    toUInt32(getSubcolumn(data_json, 'billedDurationMs')) AS billed_duration_ms,
    toUInt32(assumeNotNull(getSubcolumn(data_json, 'requestDurationMs'))) AS duration_ms,
    toLowCardinality(getSubcolumn(data_json, 'status')) AS status,
    toLowCardinality(getSubcolumn(data_json, 'architecture')) AS architecture,
    toLowCardinality(getSubcolumn(data_json, 'environment')) AS environment
FROM Vercel_Shared.hfi_usage_facts_function_invocation
WHERE isNotNull(getSubcolumn(data_json, 'requestDurationMs'))

TYPE MATERIALIZED
DATASOURCE function_invocations
`}),a.push({filename:"datasources/function_invocations.datasource",contents:`
VERSION 1

${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >
    timestamp DateTime,
    owner_id String,
    project_id String,
    provisioned_memory_mb UInt16,
    billed_duration_ms UInt32,
    duration_ms UInt32,
    billed_duration_gbhr Float32 DEFAULT (billed_duration_ms / ((1000 * 60) * 60)) * (provisioned_memory_mb / 1000),
    duration_gbhr Float32 DEFAULT (duration_ms / ((1000 * 60) * 60)) * (provisioned_memory_mb / 1000),
    status LowCardinality(String),
    architecture LowCardinality(String) DEFAULT '',
    environment LowCardinality(String) DEFAULT ''

ENGINE "MergeTree"
ENGINE_PARTITION_KEY "toYYYYMM(timestamp)"
ENGINE_SORTING_KEY "project_id, toStartOfDay(timestamp)"
ENGINE_TTL toDateTime(timestamp) + toIntervalDay(365)${this.sharedWith&&this.sharedWith.length>0?`
SHARED_WITH >
    ${this.sharedWith.join("\n    ")}`:""}
`});let b=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
%
{{ max_threads(Int32(threads, 2)) }}
SELECT
    timestamp,
    project_id as projectId,
    provisioned_memory_mb as provisionedMemoryMb,
    billed_duration_ms as billedDurationMs,
    duration_ms as requestDurationMs,
    status,
    billed_duration_gbhr as billedDurationGbhr,
    duration_gbhr as requestDurationGbhr,
    environment

FROM function_invocations
WHERE
    project_id = {{ String(projectId, required=True) }}
    AND timestamp >= {{ DateTime(startTime, required=True) }}
    AND timestamp < {{ DateTime(endTime, required=True) }}
`;return a.push({filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:b}),a}},am="Vercel_Observability",an=["vercel-alerts_production","alerts_read__ingest_token","development_read_token_new","production_read_token_new","vercel_agent_production","api-backoffice","api-dashboard","api-observability","api-security","api-analytics","api-team-members","api-web-analytics","datadog_integration_token_obsidian","admin_production_read_token","deep_review_production_read_token","api-speed-insights"],ao="Vercel_Analytics",ap=["api-web-analytics","observability_api_tinybird_read_token_vercel_analytics"],aq="2026-11-19 00:00:00";function ar(a){return!("queryable"in a)}function as(a){return"storageType"in a}function at(a){return!("queryable"in a)}function au(a){return"storageType"in a}var av=class{constructor(a){if(void 0!==a.tinybirdPipeQuery&&void 0!==a.materializations)throw Error("Either tinybirdPipeQuery or materializations must be set, not both");if(a.tinybirdPipeQuery&&!a.materializations&&a.tinybirdPipe&&(a.materializations=[{name:a.tinybirdPipe,query:a.tinybirdPipeQuery}]),this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdPipe=a.tinybirdPipe,this.tinybirdPipeQuery=a.tinybirdPipeQuery,this.materializations=a.materializations,this.tinybirdDatasource=a.tinybirdDatasource,this.tinybirdDatasourcePartitionKey=a.tinybirdDatasourcePartitionKey,this.tinybirdDatasourceSortingKey=a.tinybirdDatasourceSortingKey,this.createTinybirdDatasource=a.createTinybirdDatasource??!0,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.sharedWith=a.sharedWith,this.event=a.event,this.dimensions=a.dimensions,this.measures=a.measures,this.retention=a.retention,this.dataStart=a.dataStart,this.determineScopeBy=a.determineScopeBy??"project",this.timestampStorageType=a.timestampStorageType??"DateTime('UTC')",void 0!==a.eventCountPerDayQuery){let b=a.eventCountPerDayQuery;this.eventCountPerDayQuery=()=>b(this)}if(void 0!==a.eventUsageQuery){let b=a.eventUsageQuery;this.eventUsage=a=>b(this,a)}if(this.createTinybirdDatasource&&(!this.tinybirdDatasourcePartitionKey||!this.tinybirdDatasourceSortingKey))throw Error("Partition and sorting keys must be specified in order to create the datasource");if(!this.createTinybirdDatasource&&(this.tinybirdDatasourcePartitionKey||this.tinybirdDatasourceSortingKey))throw Error("Partition and sorting keys can't be specified because a datasource isn't being created")}canServe(a){let b=this.dimensions.filter(ar).map(a=>a.name);b.includes("projectId")&&!b.includes("projectName")&&b.push("projectName");let c=this.measures.filter(at).map(a=>a.name).concat("count");return("owner"!==this.determineScopeBy||"owner"===a.scope.type)&&("owner"!==this.determineScopeBy||void 0===a.excludedProjectIds||!(a.excludedProjectIds.length>0))&&(0,i.T)({spec:{allowedDimensions:b,allowedMeasures:c,allowedEvents:[this.event],oldestStartTime:"forever"===this.retention?void 0:this.retention,oldestStartDate:this.dataStart},query:a})}buildQuery(a){let b=X(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:{...K(a),excludeProjectIds:"owner"===this.determineScopeBy?void 0:a.excludedProjectIds?.join(","),includeTeamAuthRows:"projectOrKey"===this.determineScopeBy&&a.queryContext?.includeAiGatewayTeamAuthRows?"true":void 0}}}buildSchemas(){let a=[];if(this.materializations)for(let{name:b,query:c}of this.materializations){let d=`
NODE materialization
SQL >${c}

TYPE MATERIALIZED
DATASOURCE ${this.tinybirdDatasource}
`;a.push({filename:`pipes/${b}.pipe`,contents:d})}if(this.createTinybirdDatasource){let b=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >
    timestamp ${this.timestampStorageType},

    -- Dimensions
    ${this.dimensions.filter(as).map(a=>`${ar(a)?a.column??a.name:a.column} ${a.storageType}${void 0!==a.defaultValue?` DEFAULT ${(0,m.H)(a.defaultValue)}`:""}`).join(",\n    ")}${this.measures.filter(au).length>0?",":""}

    -- Measures
    ${this.measures.filter(au).map(a=>`${at(a)?a.column??a.name:a.column} ${a.storageType}${void 0!==a.defaultValue?` DEFAULT ${(0,m.H)(a.defaultValue)}`:""}`).join(",\n    ")}

ENGINE "MergeTree"
ENGINE_PARTITION_KEY "${this.tinybirdDatasourcePartitionKey}"
ENGINE_SORTING_KEY "${this.tinybirdDatasourceSortingKey}"
${"forever"===this.retention?"":`ENGINE_TTL toDateTime(timestamp) + ${(0,m.W)(this.retention)}`}${this.sharedWith&&this.sharedWith.length>0?`
SHARED_WITH >
    ${this.sharedWith.join("\n    ")}`:""}
`;a.push({filename:`datasources/${this.tinybirdDatasource}.datasource`,contents:b})}let b=this.measures.filter(at),c=this.dimensions.filter(ar),d=c.find(a=>{let{name:b}=a;return"projectId"===b})?.column,e="project"===this.determineScopeBy?u("projectIds","ownerId",!0):void 0,f="owner"===this.determineScopeBy?void 0:t,g="projectOrKey"===this.determineScopeBy?`ownerId = {{ String(ownerId, required=True) }}
        AND (${u("projectIds","ownerId",!0)}
        OR (projectId = '' AND keyId IN (
    SELECT keyId FROM Vercel_Shared.keys_v1 WHERE teamId = {{ String(ownerId, required=True) }}
  ))
        OR ({{ Boolean(includeTeamAuthRows, False) }} AND projectId = '' AND keyId = '' AND authMethod IN ('app_token', 'personal_access_token')))`:void 0,h="store"===this.determineScopeBy?v("projectIds","ownerId"):void 0,i=d?`${d} as projectId,`:"projectId,",j=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
  %
  {{ max_threads(Int32(threads, 16)) }}

  SELECT
    timestamp,
    ${"owner"===this.determineScopeBy?"":i}

    -- Dimensions
    ${c.filter(a=>!("joinOnColumn"in a)).flatMap(a=>{let b=[];"derivationSql"in a?b.push(`${a.derivationSql} as ${a.name}`):b.push(void 0===a.column?a.name:`${a.column??a.name} as ${a.name}`);let c=`-- deprecated, prefer ${a.name}
    `;return b.push(...a.deprecatedNames?.map(b=>"column"in a&&b===a.column?`${c}${b}`:`${c}${a.name} as ${b}`)??[]),b}).join(",\n    ")}${b.length>0?",":""}

    -- Measures
    ${b.flatMap(a=>{let b=[];"derivationSql"in a?b.push(`${a.derivationSql} as ${a.name}`):b.push(void 0===a.column?a.name:`${a.column} as ${a.name}`);let c=`-- deprecated, prefer ${a.name}
    `;return b.push(...a.deprecatedNames?.map(b=>"column"in a&&b===a.column?`${c}${b}`:`${c}${a.name} as ${b}`)??[]),b}).join(",\n    ")}
  FROM ${this.tinybirdDatasource}
  WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
    ${f??""} AND ${e??g??h??"ownerId = {{ String(ownerId, required=True) }}"}
`;return a.push({filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:j}),a}},aw=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_image_transformation",tinybirdPipeQuery:`
    WITH
        JSONExtract(data, 'Tuple (
            projectId String,
            deploymentId String,
            deploymentPlan String,
            environment String,
            billableRegion String,
            imageSource String,
            imageSourcePathname String,
            sourceHash String,
            format String,
            quality Int64,
            width Int64,
            statusCode Int64,
            sourceSizeBytes Int64,
            optimizedSizeBytes Int64,
            durationMs Float64
        )') AS data_json
    SELECT
        at as timestamp,
        name as source,
        getSubcolumn(data_json, 'projectId') as projectId,
        getSubcolumn(data_json, 'deploymentId') as deploymentId,
        getSubcolumn(data_json, 'deploymentPlan') as deploymentPlan,
        getSubcolumn(data_json, 'environment') as environment,
        getSubcolumn(data_json, 'billableRegion') as billableRegion,

        -- imageSource is used for billing. imageSourcePathname is what should be displayed to the user
        getSubcolumn(data_json, 'imageSource') as imageSource,
        getSubcolumn(data_json, 'imageSourcePathname') as imageSourcePathname,

        if(domain(imageSourcePathname) = '', 'local', domain(imageSourcePathname)) as sourceHostname,
        if(sourceHostname == 'local', extractAllGroupsVertical(imageSourcePathname, '^[\\w/]*?\\/basepath(\\/.*$)')[1][1], path(imageSourcePathname)) as sourcePath,
        getSubcolumn(data_json, 'sourceHash') as sourceHash,
        getSubcolumn(data_json, 'format') as format,
        getSubcolumn(data_json, 'quality') :: Int8 as quality,
        getSubcolumn(data_json, 'width') :: Int32 as width,
        getSubcolumn(data_json, 'statusCode') :: Int16 as statusCode,

        -- Measures
        if(statusCode = 304, -1, getSubcolumn(data_json, 'sourceSizeBytes')) :: Int32 as sourceSizeBytes,
        if(statusCode = 304, -1, getSubcolumn(data_json, 'optimizedSizeBytes')) :: Int32 as optimizedSizeBytes,
        getSubcolumn(data_json, 'durationMs') :: Float32 as durationMs
    FROM Vercel_Shared.hfi_usage_facts_v2
    -- the preview is a non-billed version of the usage fact which is emitted for observability/estimation purposes only
    WHERE name = 'IMAGE_TRANSFORMATION' OR name = 'IMAGE_TRANSFORMATION_PREVIEW'
  `,tinybirdDatasource:"image_transformations_raw",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"projectId, toStartOfHour(timestamp), sourcePath",tinybirdEndpoint:"ep_image_transformations_raw_v3",tinybirdReadTokens:an,eventCountPerDayQuery:a=>`
        WITH
          1 + if(toLastDayOfMonth(day) < today(), toLastDayOfMonth(day), today()) - if(toStartOfMonth(day) > toDate(min(timestamp)), toStartOfMonth(day), toDate(min(timestamp))) as daysInMonth
        SELECT '${a.event}' as event, YYYYMMDDToDate(1 + toYYYYMM(timestamp) * 100) as day, (count() / daysInMonth) :: UInt64 as eventCount
        FROM ${a.tinybirdDatasource}
        GROUP BY ALL
        HAVING day >= toDate(min(timestamp))
        ORDER BY day ASC WITH FILL TO today() INTERPOLATE (event, eventCount)
    `,event:"imageTransformation",retention:{days:92},dimensions:[{queryable:!1,column:"source",storageType:"LowCardinality(String)"},{name:"projectId",storageType:"String"},{name:"projectName",joinOnColumn:"projectId",table:a=>(0,o.x)(a)},{name:"deploymentId",storageType:"String"},{queryable:!1,column:"deploymentPlan",storageType:"LowCardinality(String)"},{name:"environment",storageType:"LowCardinality(String)"},{name:"imageTransformationRegion",column:"billableRegion",storageType:"LowCardinality(String)"},{name:"optimizedFormatMimeType",column:"format",storageType:"LowCardinality(String)"},{queryable:!1,column:"imageSource",storageType:"String"},{name:"sourceImagePathname",column:"imageSourcePathname",storageType:"String"},{name:"sourceImageHostname",column:"sourceHostname",storageType:"String"},{name:"sourceImage",column:"sourcePath",storageType:"String"},{name:"sourceImageHash",column:"sourceHash",storageType:"String"},{name:"optimizedQuality",column:"quality",storageType:"Int8"},{name:"optimizedWidthPixels",column:"width",storageType:"Int32"},{name:"httpStatus",column:"statusCode",storageType:"Int16"}],measures:[{name:"sourceSizeBytes",derivationSql:"if(statusCode = 304, -1, sourceSizeBytes)"},{queryable:!1,column:"sourceSizeBytes",storageType:"Int32"},{name:"optimizedSizeBytes",derivationSql:"if(statusCode = 304, -1, optimizedSizeBytes)"},{queryable:!1,column:"optimizedSizeBytes",storageType:"Int32"},{name:"requestDurationMs",column:"durationMs",storageType:"Float32"},{name:"compressionRatio",derivationSql:"if(statusCode = 304 or optimizedSizeBytes < 0 or sourceSizeBytes < 0, -1, sourceSizeBytes / optimizedSizeBytes)"},{name:"sizeChangePercent",derivationSql:"if(statusCode = 304 or optimizedSizeBytes < 0 or sourceSizeBytes < 0, -1, 100 * ((optimizedSizeBytes / sourceSizeBytes) - 1))"}]}),ax=new Set(["timestamp","projectId","deploymentId","environment","route","cacheResult","cacheTags"]),ay=class{constructor(a){this.event="imageTransformation",this.tinybirdWorkspace=a.tinybirdWorkspace,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.retention=a.retention}canServe(a){return"imageTransformation"===a.event&&(a.groupBy?.includes("cacheTags")??!1)}buildQuery(a){Q("imageTransformation",a,ax);let b=X(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:K(a)}}buildSchemas(){let a=this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n"),b=`
${a}
NODE endpoint
SQL >
    %
{{ max_threads(Int32(threads, 16)) }}
SELECT
    timestamp,
    project_id as projectId,
    deployment_id as deploymentId,
    environment,
    route,
    cache as cacheResult,
    arrayJoin(cache_tags) as cacheTags
FROM proxy_response_raw
WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
  AND path_type_variant = 'imgopt'
  AND cache_tags != []
  AND ${u("projectIds","ownerId")}
`;return[{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:b}]}},az=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_vdc_operation",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          units Nullable(Int64),
          projectId String,
          origin String,
          billableRegion String
      )') AS data_json,
    if(isNotNull(getSubcolumn(data_json, 'units')), assumeNotNull(getSubcolumn(data_json, 'units')), -1)::Int32 as units
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'projectId') as projectId,

      -- Dimensions
      getSubcolumn(data_json, 'origin') :: LowCardinality(String) as origin,
      getSubcolumn(data_json, 'billableRegion') :: LowCardinality(String) as billableRegion,
      name :: LowCardinality(String) as operation,

      -- Measures
      if(operation = 'VDC_READ', units, -1) as vdcReadUnits,
      if(operation = 'VDC_WRITE', units, -1) as vdcWriteUnits
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'VDC_READ' OR name = 'VDC_WRITE'`,tinybirdDatasource:"vdc_operation_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"toStartOfHour(timestamp), projectId, origin",tinybirdEndpoint:"ep_vdc_operation_raw_v1",tinybirdReadTokens:an,event:"vdcOperation",dimensions:[{name:"projectId",storageType:"String"},{queryable:!1,column:"operation",storageType:"LowCardinality(String)"},{name:"vdcOperationOrigin",column:"origin",storageType:"LowCardinality(String)"},{name:"dataCacheRegion",deprecatedNames:["vdcRegion"],column:"billableRegion",storageType:"LowCardinality(String)"}],measures:[{name:"vdcReadUnits",storageType:"Int32"},{name:"vdcWriteUnits",storageType:"Int32"}],retention:{days:92}}),aA=class{constructor(a){this.tinybirdWorkspace=a.tinybirdWorkspace,this.eventsDatasource=a.eventsDatasource??"Vercel_Analytics.events_v2",this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.event="analyticsPageview",this.dimensions=["country","deviceType","projectName","visitorId","userId","groupId","environment","route","requestPath","requestHostname","referrerHostname","osName","browserName","utmSource","utmMedium","utmCampaign","utmContent","utmTerm","flags"],this.measurements=a.measurements,this.aggregations=a.aggregations}canServe(a){return!(a.event!==this.event||"project"===a.scope.type&&a.scope.projectIds.length>1||a.groupBy.some(a=>!(0,n.B)(a,this.event)))}buildQuery(a){let b=X(a);return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:{...K(a),type:"analyticsPageview"===this.event?"pageview":"event"}}}buildSchemas(){let a=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
%
{{ max_threads(Int32(threads, 2)) }}
SELECT
    * EXCEPT (
      vercel_env,
      project_id,
      owner_id,
      device_id,
      span_id,
      dynamic_path,
      hostname,
      referrer_hostname,
      device_type,
      query_params,
      path,
      event_name,
      event_data
    ),
    path AS requestPath,
    hostname AS requestHostname,
    device_id AS visitorId,
    owner_id AS ownerId,
    project_id AS projectId,
    span_id AS spanId,
    dynamic_path AS route,
    device_type AS deviceType,
    referrer_hostname AS referrerHostname,
    os_name AS osName,
    client_name AS browserName,
    vercel_env AS environment,
    event_name AS eventName,
    event_data AS eventData,
    simpleJSONExtractString(query_params, 'utm_source')   AS utmSource,
    simpleJSONExtractString(query_params, 'utm_medium')   AS utmMedium,
    simpleJSONExtractString(query_params, 'utm_campaign') AS utmCampaign,
    simpleJSONExtractString(query_params, 'utm_content')  AS utmContent,
    simpleJSONExtractString(query_params, 'utm_term')     AS utmTerm
FROM ${this.eventsDatasource}
WHERE
    ${u("projectIds","ownerId")}
    AND type = {{ String(type, required=True) }}
    AND timestamp >= {{ DateTime(startTime, required=True) }}
    AND timestamp < {{ DateTime(endTime, required=True) }}
`;return[{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:a}]}},aB=class extends aA{constructor(a){super(a),this.event="analyticsEvent",this.dimensions=[...this.dimensions,"eventName","eventData"]}},aC=`JSONExtract(query_params, 'Tuple (
        utm_source String,
        utm_medium String,
        utm_campaign String,
        utm_content String,
        utm_term String
    )') AS query_params_json`,aD={requestPath:"path",route:"dynamic_path"},aE={requestHostname:"hostname",referrerHostname:"referrer_hostname"},aF=["eventType","environment"],aG=["country","deviceType","osName","browserName","utmSource","utmMedium","utmCampaign","utmContent","utmTerm"];function aH(a){let{workspace:b,suffix:c,granularity:d,dims:e,colNames:f}=a,g={tinybirdDatasource:b.eventsDatasource,tinybirdWorkspace:b.tinybirdWorkspace,tinybirdReadTokens:b.tinybirdReadTokens,measurements:[{name:"count"}],aggregations:["sum","unique"],uniqueDimensions:[{dimension:"visitorId",columnName:"deviceIdUniq",storageType:"UInt32"}],retention:{days:763},granularity:d,dataFilterSql:`timestamp >= '${b.materializationStartSql}'`,materializationWithSql:aC,sharedWith:b.sharedWith};return{pageview:new W({...g,tinybirdEndpoint:`ep_web_analytics_pageview_${c}`,tinybirdMaterialization:`web_analytics_${c}`,tinybirdPipe:`pipe_web_analytics_${c}`,event:"analyticsPageview",dimensions:[...aF,...e],datasourceColumnNames:f,endpointFilterSql:"eventType = 'pageview'"}),event:new W({...g,tinybirdEndpoint:`ep_web_analytics_event_${c}`,tinybirdMaterialization:`web_analytics_${c}`,tinybirdPipe:`pipe_web_analytics_${c}`,event:"analyticsEvent",dimensions:[...aF,...e,"eventName"],datasourceColumnNames:{...f,eventName:"event_name"},endpointFilterSql:"eventType = 'event'"})}}var aI={projectId:"project_id",environment:"vercel_env",visitorId:"device_id",eventType:"type",deviceType:"device_type",osName:"os_name",browserName:"client_name",utmSource:"getSubcolumn(query_params_json, 'utm_source')",utmMedium:"getSubcolumn(query_params_json, 'utm_medium')",utmCampaign:"getSubcolumn(query_params_json, 'utm_campaign')",utmContent:"getSubcolumn(query_params_json, 'utm_content')",utmTerm:"getSubcolumn(query_params_json, 'utm_term')"};function aJ(a){let b=aH({workspace:a,suffix:"agg_hourly_v1",granularity:{hours:1},dims:aG,colNames:aI}),c=aH({workspace:a,suffix:"path_agg_hourly_v1",granularity:{hours:1},dims:["requestPath","route",...aG],colNames:{...aI,...aD}}),d=aH({workspace:a,suffix:"host_agg_hourly_v1",granularity:{hours:1},dims:["requestHostname","referrerHostname",...aG],colNames:{...aI,...aE}}),e={tinybirdWorkspace:a.tinybirdWorkspace,eventsDatasource:a.eventsDatasource,tinybirdEndpoint:"analytics_filtered_events_v3",tinybirdReadTokens:a.tinybirdReadTokens,measurements:["count","viewsPerVisitor"],aggregations:["sum","unique"]},f=new aA(e),g=new aB(e),h=[b.pageview,d.pageview,c.pageview,f,b.event,d.event,c.event,g];return{pageviewRaw:f,eventRaw:g,tables:h}}var aK=aJ({tinybirdWorkspace:am,tinybirdReadTokens:an,eventsDatasource:"Vercel_Analytics.events_v2",materializationStartSql:"2026-05-28 12:00:00",sharedWith:[ao]});aK.pageviewRaw,aK.eventRaw;var aL=aK.tables;aJ({tinybirdWorkspace:ao,tinybirdReadTokens:ap,eventsDatasource:"events_v2",materializationStartSql:aq}).tables;var aM=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_vdc_revalidation",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          tags String,
          projectId String,
          customerEnv String,
          origin String,
          deploymentId String,
          deploymentPlan String,
          requestId String,
          domain String,
          region String,
          receivedItems Int64,
          receivedTags Int64
      )') AS data_json,
      getSubcolumn(data_json, 'tags') as tagsRaw
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'projectId') as projectId,

      -- Dimensions
      name,
      getSubcolumn(data_json, 'customerEnv') :: LowCardinality(String) as environment,
      getSubcolumn(data_json, 'origin') :: LowCardinality(String) as origin,
      getSubcolumn(data_json, 'deploymentId') as deploymentId,
      getSubcolumn(data_json, 'deploymentPlan') as deploymentPlan,
      getSubcolumn(data_json, 'requestId') as requestId,
      getSubcolumn(data_json, 'domain') as domain,
      getSubcolumn(data_json, 'region') :: LowCardinality(String) as region,
      if(tagsRaw = '', emptyArrayString(), splitByChar(',', tagsRaw)) :: Array(String) as tags,

      -- Measures
      getSubcolumn(data_json, 'receivedItems') :: Int32 as receivedItems,
      getSubcolumn(data_json, 'receivedTags') :: Int32 as receivedTags
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name IN ('VSC_REVALIDATE', 'VSC_INVALIDATE')`,tinybirdDatasource:"vdc_revalidation_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"toStartOfHour(timestamp), projectId",tinybirdEndpoint:"ep_vdc_revalidation_raw_v1",tinybirdReadTokens:an,event:"vdcRevalidation",dimensions:[{name:"projectId",storageType:"String"},{queryable:!1,column:"name",storageType:"LowCardinality(String)",defaultValue:"VSC_REVALIDATE"},{name:"environment",storageType:"LowCardinality(String)"},{queryable:!1,column:"origin",storageType:"LowCardinality(String)"},{name:"cacheApi",derivationSql:"if(origin = 'RUNTIME_CACHE', 'runtimeCache', 'dataCache')"},{name:"deploymentId",storageType:"String"},{queryable:!1,column:"deploymentPlan",storageType:"LowCardinality(String)"},{name:"requestId",storageType:"String"},{name:"requestHostname",column:"domain",storageType:"String"},{name:"dataCacheRegion",deprecatedNames:["vdcRegion"],column:"region",storageType:"LowCardinality(String)"},{queryable:!1,column:"tags",storageType:"Array(String)"},{name:"tagName",derivationSql:"arrayJoin(tags)"}],measures:[{queryable:!1,column:"receivedTags",storageType:"Int32"},{queryable:!1,column:"receivedItems",storageType:"Int32"}],retention:{days:92}}),aN=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_vdc_eviction",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          projectId String,
          customerEnv String,
          origin String,
          region String,
          evictedBytes Int64,
          evictedItems Int64,
          cacheSizeBytes Int64
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'projectId') as projectId,

      -- Dimensions
      getSubcolumn(data_json, 'customerEnv') :: LowCardinality(String) as environment,
      getSubcolumn(data_json, 'origin') :: LowCardinality(String) as origin,
      getSubcolumn(data_json, 'region') :: LowCardinality(String) as region,

      -- Measures
      getSubcolumn(data_json, 'evictedBytes') :: Int32 as evictedBytes,
      getSubcolumn(data_json, 'evictedItems') :: Int32 as evictedItems,
      getSubcolumn(data_json, 'cacheSizeBytes') :: Int64 as cacheSizeBytes
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'VSC_LRU_EVICT'`,tinybirdDatasource:"vdc_eviction_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"toStartOfHour(timestamp), projectId",tinybirdEndpoint:"ep_vdc_eviction_raw_v1",tinybirdReadTokens:an,event:"vdcEviction",dimensions:[{name:"projectId",storageType:"String"},{queryable:!1,column:"origin",storageType:"LowCardinality(String)"},{name:"cacheApi",derivationSql:"if(origin = 'RUNTIME_CACHE', 'runtimeCache', 'dataCache')"},{name:"environment",storageType:"LowCardinality(String)"},{name:"dataCacheRegion",deprecatedNames:["vdcRegion"],column:"region",storageType:"LowCardinality(String)"}],measures:[{name:"evictedBytes",storageType:"Int32"},{name:"evictedItems",storageType:"Int32"},{queryable:!1,column:"cacheSizeBytes",storageType:"Int64"}],retention:{days:92}}),aO=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_vdc_item_operation",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          tags String,
          ownerId String,
          projectId String,
          customerEnv String,
          origin String,
          deploymentId String,
          itemId String,
          name String,
          deploymentPlan String,
          requestId String,
          domain String,
          region String,
          revalidateAfter Nullable(Int64),
          namespaceShardKey String,
          hit Bool,
          revalidated Bool,
          stale Bool,
          readUnits Nullable(Int64),
          writeUnits Nullable(Int64),
          receivedBytes Nullable(Int64),
          receivedTags Nullable(Int64),
          sentBytes Nullable(Int64),
          namespaceShardCount Nullable(Int64),
          namespaceShardItemCount Nullable(Int64),
          namespaceShardSize Nullable(Int64),
          namespaceShardUsedSize Nullable(Int64),
          age Nullable(Int64)
      )') AS data_json,
      getSubcolumn(data_json, 'tags') as tagsRaw
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,
      getSubcolumn(data_json, 'projectId') as projectId,

      -- Dimensions
      getSubcolumn(data_json, 'customerEnv') :: LowCardinality(String) as environment,
      getSubcolumn(data_json, 'origin') :: LowCardinality(String) as origin,
      getSubcolumn(data_json, 'deploymentId') as deploymentId,
      getSubcolumn(data_json, 'itemId') as itemId,
      -- For a reason unknown to me, this query does not return any results if this filed is named 'name'
      getSubcolumn(data_json, 'name') as itemName,
      getSubcolumn(data_json, 'deploymentPlan') as deploymentPlan,
      getSubcolumn(data_json, 'requestId') as requestId,
      getSubcolumn(data_json, 'domain') as domain,
      getSubcolumn(data_json, 'region') :: LowCardinality(String) as region,
      if(tagsRaw = '', emptyArrayString(), splitByChar(',', tagsRaw)) :: Array(String) as tags,
      multiIf(
        name = 'VSC_GET', 'get',
        name = 'VSC_SET', 'set',
        ''
      ) :: LowCardinality(String) as operation,
      name as eventSource,
      if(isNotNull(getSubcolumn(data_json, 'revalidateAfter')), assumeNotNull(getSubcolumn(data_json, 'revalidateAfter')), -1) :: Int32 as revalidateAfter,
      getSubcolumn(data_json, 'namespaceShardKey') :: String as namespaceShardKey,

      getSubcolumn(data_json, 'hit') as hit,
      getSubcolumn(data_json, 'revalidated') as revalidated,
      getSubcolumn(data_json, 'stale') as stale,

      -- Measures
      if(isNotNull(getSubcolumn(data_json, 'readUnits')), assumeNotNull(getSubcolumn(data_json, 'readUnits')), -1) :: Int32 as readUnits,
      if(isNotNull(getSubcolumn(data_json, 'writeUnits')), assumeNotNull(getSubcolumn(data_json, 'writeUnits')), -1) :: Int32 as writeUnits,
      if(isNotNull(getSubcolumn(data_json, 'receivedBytes')), assumeNotNull(getSubcolumn(data_json, 'receivedBytes')), -1) :: Int32 as receivedBytes,
      if(isNotNull(getSubcolumn(data_json, 'receivedTags')), assumeNotNull(getSubcolumn(data_json, 'receivedTags')), -1) :: Int32 as receivedTags,
      if(isNotNull(getSubcolumn(data_json, 'sentBytes')), assumeNotNull(getSubcolumn(data_json, 'sentBytes')), -1) :: Int32 as sentBytes,

      if(isNotNull(getSubcolumn(data_json, 'namespaceShardCount')), assumeNotNull(getSubcolumn(data_json, 'namespaceShardCount')), -1) :: Int32 as namespaceShardCount,
      if(isNotNull(getSubcolumn(data_json, 'namespaceShardItemCount')), assumeNotNull(getSubcolumn(data_json, 'namespaceShardItemCount')), -1) :: Int32 as namespaceShardItemCount,
      if(isNotNull(getSubcolumn(data_json, 'namespaceShardSize')), assumeNotNull(getSubcolumn(data_json, 'namespaceShardSize')), -1) :: Int64 as namespaceShardSize,
      if(isNotNull(getSubcolumn(data_json, 'namespaceShardUsedSize')), assumeNotNull(getSubcolumn(data_json, 'namespaceShardUsedSize')), -1) :: Int64 as namespaceShardUsedSize,
      if(isNotNull(getSubcolumn(data_json, 'age')), assumeNotNull(getSubcolumn(data_json, 'age')), -1) :: Int32 as age
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'VSC_GET' OR name = 'VSC_SET'`,tinybirdDatasource:"vdc_item_operation_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"toStartOfHour(timestamp), projectId, environment, itemName",tinybirdEndpoint:"ep_vdc_item_operation_raw_v1",tinybirdReadTokens:an,event:"dataCacheEntryOperation",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},{name:"environment",storageType:"String"},{queryable:!1,column:"origin",storageType:"LowCardinality(String)"},{name:"cacheApi",derivationSql:"if(origin = 'RUNTIME_CACHE', 'runtimeCache', 'dataCache')"},{name:"deploymentId",storageType:"String"},{queryable:!1,column:"deploymentPlan",storageType:"LowCardinality(String)"},{name:"entryName",deprecatedNames:["itemName"],column:"itemName",storageType:"String"},{name:"entryItemId",column:"itemId",storageType:"String"},{name:"requestId",column:"requestId",storageType:"String"},{name:"requestHostname",column:"domain",storageType:"String"},{name:"dataCacheRegion",deprecatedNames:["vdcRegion"],column:"region",storageType:"String"},{queryable:!1,column:"tags",storageType:"Array(String)"},{queryable:!1,column:"operation",storageType:"LowCardinality(String)"},{queryable:!1,column:"eventSource",storageType:"LowCardinality(String)"},{name:"entryRevalidateSeconds",column:"revalidateAfter",storageType:"Int32"},{name:"cacheResult",derivationSql:"multiIf(operation in ('set', 'write'), '', hit, 'HIT', revalidated, 'REVALIDATED', stale, 'STALE', 'MISS')"},{name:"cacheOperation",derivationSql:"if(operation in ('set', 'write'), 'write', 'read')"},{queryable:!1,column:"hit",storageType:"UInt8"},{queryable:!1,column:"revalidated",storageType:"UInt8"},{queryable:!1,column:"stale",storageType:"UInt8"},{queryable:!1,column:"namespaceShardKey",storageType:"String"}],measures:[{name:"vdcReadUnits",column:"readUnits",storageType:"Int32"},{name:"vdcWriteUnits",column:"writeUnits",storageType:"Int32"},{name:"vdcWriteBytes",column:"receivedBytes",storageType:"Int32"},{name:"vdcReadBytes",column:"sentBytes",storageType:"Int32"},{name:"vdcWrittenTags",column:"receivedTags",storageType:"Int32"},{name:"entryRevalidateSeconds",deprecatedNames:["itemTtlSeconds"],derivationSql:"revalidateAfter"},{queryable:!1,column:"namespaceShardCount",storageType:"Int32",defaultValue:-1},{queryable:!1,column:"namespaceShardItemCount",storageType:"Int32",defaultValue:-1},{queryable:!1,column:"namespaceShardSize",storageType:"Int64",defaultValue:-1},{queryable:!1,column:"namespaceShardUsedSize",storageType:"Int64",defaultValue:-1},{name:"entryAgeSeconds",column:"age",storageType:"Int32",defaultValue:-1}],retention:{days:92}}),aP=new av({tinybirdWorkspace:am,createTinybirdDatasource:!1,tinybirdDatasource:"vdc_item_operation_raw_v1",tinybirdEndpoint:"ep_vdc_tag_operation_raw_v1",tinybirdReadTokens:an,event:"vdcTagOperation",dimensions:[{name:"projectId",storageType:"String"},{name:"environment",storageType:"String"},{name:"cacheApi",derivationSql:"if(origin = 'RUNTIME_CACHE', 'runtimeCache', 'dataCache')"},{name:"deploymentId",storageType:"String"},{queryable:!1,column:"deploymentPlan",storageType:"LowCardinality(String)"},{name:"entryName",column:"itemName",deprecatedNames:["itemName"],storageType:"String"},{name:"tagName",derivationSql:"arrayJoin(tags)"},{name:"entryId",column:"itemId",storageType:"String"},{queryable:!1,column:"requestId",storageType:"String"},{name:"requestHostname",column:"domain",storageType:"String"},{name:"dataCacheRegion",deprecatedNames:["vdcRegion"],column:"region",storageType:"String"},{queryable:!1,column:"tags",storageType:"Array(String)"},{queryable:!1,column:"operation",storageType:"LowCardinality(String)"},{queryable:!1,column:"eventSource",storageType:"LowCardinality(String)"},{name:"entryRevalidateSeconds",deprecatedNames:["itemTtlSeconds"],column:"revalidateAfter",storageType:"Int32"},{name:"cacheResult",derivationSql:"multiIf(operation = 'set', 'MISS', hit, 'HIT', revalidated, 'REVALIDATED', stale, 'STALE', 'MISS')"},{name:"cacheOperation",derivationSql:"if(operation in ('set', 'write'), 'write', 'read')"},{queryable:!1,column:"hit",storageType:"UInt8"},{queryable:!1,column:"revalidated",storageType:"UInt8"},{queryable:!1,column:"stale",storageType:"UInt8"}],measures:[{name:"vdcReadUnits",column:"readUnits",storageType:"Int32"},{name:"vdcWriteUnits",column:"writeUnits",storageType:"Int32"},{name:"vdcWriteBytes",column:"receivedBytes",storageType:"Int32"},{name:"vdcReadBytes",column:"sentBytes",storageType:"Int32"},{name:"entryRevalidateSeconds",derivationSql:"revalidateAfter"}],retention:{days:92}}),aQ=[{name:"projectId",column:"project_id",storageType:"String"},{name:"projectName",joinOnColumn:"projectId",table:a=>(0,o.x)(a)},{name:"deploymentId",column:"deployment_id",storageType:"String"},{name:"environment",column:"vercel_env",storageType:"LowCardinality(String)"},{name:"requestHostname",column:"hostname",storageType:"String"},{name:"requestPath",column:"path",storageType:"String"},{name:"route",column:"dynamic_path",storageType:"String"},{name:"country",column:"country",storageType:"LowCardinality(String)"},{name:"deviceType",column:"device_type",storageType:"LowCardinality(String)"},{name:"osName",column:"os_name",storageType:"LowCardinality(String)"},{name:"browserName",column:"client_name",storageType:"LowCardinality(String)"},{name:"browserEngine",column:"browser_engine",storageType:"LowCardinality(String)"},{name:"navigationType",derivationSql:"if(navigation_type = 'soft-navigation', 'soft', 'hard')"},{name:"attributionTarget",column:"attribution_target",storageType:"String"},{name:"attributionEventName",column:"attribution_event_name",storageType:"String"}];function aR(a){return new av({...a,createTinybirdDatasource:!1,tinybirdEndpoint:"ep_speed_insights_metric_v2",determineScopeBy:"project",event:"speedInsights",dimensions:[...aQ],measures:[{name:"lcpMs",derivationSql:"CASE WHEN type = 'LCP' THEN value ELSE NULL END"},{name:"fcpMs",derivationSql:"CASE WHEN type = 'FCP' THEN value ELSE NULL END"},{name:"cls",derivationSql:"CASE WHEN type = 'CLS' THEN value ELSE NULL END"},{name:"inpMs",derivationSql:"CASE WHEN type = 'INP' THEN value ELSE NULL END"},{name:"ttfbMs",derivationSql:"CASE WHEN type = 'TTFB' THEN value ELSE NULL END"}],retention:{days:92}})}var aS=aR({tinybirdWorkspace:am,tinybirdDatasource:"Vercel_Analytics.speed_insights__v1",tinybirdReadTokens:an});aR({tinybirdWorkspace:ao,tinybirdDatasource:"speed_insights__v1",tinybirdReadTokens:ap});var aT={version:10,metrics:[{metric:"FCP",required:!0,weight:.15,staticWeight:.25},{metric:"LCP",required:!0,weight:.3,staticWeight:.4},{metric:"CLS",required:!0,weight:.25,staticWeight:.35},{metric:"INP",weight:.3,staticWeight:0}],thresholds:{FCP:{p10:1800,location:8.006367567650246,median:3e3,shape:.33637698120237625},LCP:{p10:2500,location:8.294049640102028,median:4e3,shape:.3161509243324426},CLS:{p10:.1,location:-1.3862943611198906,median:.25,shape:.5099316104929315},FID:{p10:100,location:5.703782474656201,median:300,shape:.5765391628778959},INP:{p10:200,location:6.214608098422191,median:500,shape:.5099316104929315},TTFB:{p10:800,location:7.495541943884256,median:1800,shape:.46870491290796207}}},aU={...aT,version:11,thresholds:{...aT.thresholds,FCP:{...aT.thresholds.FCP,desktopP10:934,desktopLocation:7.3777589082278725,desktopMedian:1600,desktopShape:.34962454329092163},LCP:{...aT.thresholds.LCP,desktopP10:1200,desktopLocation:7.783224016336037,desktopMedian:2400,desktopShape:.41973590063398725}}};function aV(){let a=arguments.length>0&&void 0!==arguments[0]?arguments[0]:10;return 10===a?aT:11===a?aU:void 0}function aW(){let a=arguments.length>0&&void 0!==arguments[0]?arguments[0]:10,b=aV(a);if(b)return{...Object.fromEntries(Object.entries(b.thresholds).map(a=>{let[b,c]=a;return[b,{desktop:{good:c.desktopP10??c.p10,poor:c.desktopMedian??c.median},mobile:{good:c.p10,poor:c.median}}]})),RES:{desktop:{good:90,poor:50},mobile:{good:90,poor:50}}}}var aX=["FCP","LCP","CLS","FID","INP","TTFB"],aY={FCP:"fcpMs",LCP:"lcpMs",CLS:"cls",INP:"inpMs",TTFB:"ttfbMs"},aZ=Object.keys(aY),a$=Object.fromEntries(Object.entries(aY).map(a=>{let[b,c]=a;return[c,b]})),a_=aW(10),a0={p75:1,p90:2,p95:3,p99:4},a1="projectId, deviceType, environment, navigationType, timestamp, type",a2=["country","osName","browserName","deploymentId","requestHostname","route","requestPath","attributionEventName","attributionTarget"],a3=["environment","deviceType","navigationType","browserEngine"],a4=["timestamp","projectId","environment","deviceType","navigationType","type","browserEngine"],a5=class extends W{constructor(a={}){let b=["speed_insights_percentiles",...a.name?[a.name]:[],"hourly","v3"].join("_");super({event:"speedInsights",tinybirdDatasource:a.tinybirdDatasource??"Vercel_Analytics.speed_insights__v1",tinybirdMaterialization:b,tinybirdPipe:`pipe_${b}`,tinybirdEndpoint:`ep_${b}`,tinybirdWorkspace:a.tinybirdWorkspace??am,tinybirdReadTokens:a.tinybirdReadTokens??an,sharedWith:a.sharedWith,dimensions:[...a.dimensions??[...a3,...a2]],measurements:[{name:"count"},...Object.values(aY).map(a=>({name:a})),{name:"res"}],aggregations:["sum","p75","p90","p95","p99"],retention:{days:93},granularity:{hours:1},datasourceColumnNames:{projectId:"project_id",deploymentId:"deployment_id",environment:"vercel_env",requestHostname:"hostname",requestPath:"path",route:"dynamic_path",deviceType:"device_type",osName:"os_name",browserName:"client_name",browserEngine:"browser_engine",navigationType:"if(navigation_type = 'soft-navigation', 'soft', 'hard')",attributionTarget:"attribution_target",attributionEventName:"attribution_event_name"},includeP50InDatasource:!1}),this.excludeFromCostEstimation=!0,this.supportsLimitPartition=!0,this.sortingKey=`${a1}, ${a2.join(", ")}, browserEngine`,this.sortingKey=a.sortingKey??this.sortingKey,this.materializationGroupByColumns=a.materializationGroupByColumns??[...a4,...a2],this.materializationStartSql=a.materializationStartSql??"2026-10-22 08:00:00"}canServe(a){if(a.event!==this.event||a.whereSql)return!1;let b=Object.entries(a.rollups);if(0===b.length)return!1;let c=b.some(a=>{let[,b]=a;return bg(b)}),d=b.some(a=>{var b;let[,c]=a;return(b=c).filter?bh(b):!!a$[b.measure]}),e=c&&!d;if("truncate"!==a.tailRollup||a.limitPartition&&(!a.summaryOnly||0===a.groupBy.length)||"single_pass"!==a.limitRanking&&(!e||"top_by_last_bucket"===a.limitRanking)||!a.summaryOnly&&a.groupBy.length>0&&d||!super.canServe(a))return!1;let f=bn(a);if(c&&(!aV(a.queryContext?.speedInsightsFormula)||(d||!a.groupBy.includes("deviceType"))&&!f))return!1;let g=new Map;for(let[a,d]of b){if(bh(d)&&!Object.values(aY).some(a=>bi(d.filter)===bj(a))&&!f)return!1;let b=be(d,f,c);if(!b)return!1;g.set(a,b)}if(a.limitPartition){if(!f||!aW(a.queryContext?.speedInsightsFormula))return!1;let b=g.get(a.limitPartition.derivedFromRollup);if(!b||"values"!==b.source||"p75"!==b.aggregation||!Array.from(g.values()).some(a=>a.metric===b.metric&&"datapoints"===a.source))return!1}return!0}buildQuery(a){let b=bn(a),c=Object.values(a.rollups).some(a=>bg(a)),d=Object.fromEntries(Object.entries(a.rollups).map(a=>{let[d,e]=a;return[d,be(e,b,c)]})),{groupBySqlParts:e,outputGroupings:f}=C(a),g=A(a),h=(0,n.k)(a,{includeRollup:!1}),{withExpressions:i,joinClause:j}=S(a,{dimensions:h,dimensionInfo:o.$,derivationContext:{query:a,timeBucketExpression:g},preferOnClause:!0}),k=e.map(a=>{if(a.isJoinedDimension)return`any(${a.sqlAlias}) as ${a.sqlAlias}`;let b=s(a.groupExpression);return b===a.sqlAlias?a.sqlAlias:`${b} as ${a.sqlAlias}`}),l=e.filter(a=>!a.isJoinedDimension).map(a=>a.sqlAlias),p=e.map(a=>a.sqlAlias),r=a.filter?(0,m.U)(a.filter):null,t=a=>f.filter(a=>"timestamp"!==a.outputRef).map(b=>`toNullable(${a}.${b.executionRef}) as ${(0,m.a)(b.outputRef)}`),u=b=>({tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:b,params:K(a)}),v=p.map(a=>`${a},`).join("\n      "),w=p.map(a=>`component.${a},`).join("\n      "),x=function(a){let b=arguments.length>1&&void 0!==arguments[1]&&arguments[1],c=arguments.length>2&&void 0!==arguments[2]?arguments[2]:[];return[...b?["is_summary"]:[],...a?["timestamp"]:[],...p,...c]},y=function(a,b,c){let d=arguments.length>3&&void 0!==arguments[3]&&arguments[3];return bm({includeRatingCounts:!0,includeSummaryRows:d,includeTimestamp:b,name:a,dimensionGroupings:l,dimensionSelects:k,joinClause:j,timeBucketExpression:g,types:c,filterSql:r,withExpressions:i})},z=Object.fromEntries(Object.entries(d).filter(a=>{let[,{metric:b}]=a;return"RES"!==b})),B=Object.fromEntries(Object.entries(d).filter(a=>{let[,{metric:b}]=a;return"RES"===b})),E=Object.keys(z).length>0,F=Object.keys(B).length>0,G=Array.from(new Set(Object.values(z).map(a=>a.metric))),H=function(a,b,c){let d=arguments.length>3&&void 0!==arguments[3]&&arguments[3],e=x(c,d);return`
  ${b} as (
    SELECT
      ${d?"is_summary,":""}
      ${c?"timestamp,":""}
      ${v}
      ${Object.entries(z).map(a=>{let[b,c]=a;return"values"===c.source?`maxIf(values[${a0[c.aggregation]}], type = '${c.metric}') AS ${(0,m.a)(b)}`:`sumIf(${c.source}, type = '${c.metric}') AS ${(0,m.a)(b)}`}).join(",\n      ")}
    FROM ${a}
    ${e.length>0?`GROUP BY ${e.join(", ")}`:""}
  )`},[I=""]=Object.keys(a.rollups),J=a.orderBy??I,L=q(a),M=b=>Object.keys(a.rollups).map(a=>`${b}.${(0,m.a)(a)} AS summary_${a}`),N=function(a){let{deviceType:b,plans:c,query:d}=a,e=d.limitPartition;if(!e)return;if(!b)throw Error("limitPartition requires a pinned deviceType filter");let f=aW(d.queryContext?.speedInsightsFormula);if(!f)throw Error("limitPartition requires a known Speed Insights formula version");let g=c[e.derivedFromRollup];if(!g||"values"!==g.source||"p75"!==g.aggregation)throw Error(`limitPartition rollup '${e.derivedFromRollup}' must be a stored p75 percentile`);let[h]=Object.entries(c).find(a=>{let[,b]=a;return b.metric===g.metric&&"datapoints"===b.source})??[];if(!h)throw Error(`limitPartition rollup '${e.derivedFromRollup}' needs a datapoints rollup for the same metric`);return{datapoints:h,p75:e.derivedFromRollup,thresholds:f[g.metric][b]}}({query:a,plans:d,deviceType:b}),O=function(b,c){let d=arguments.length>2&&void 0!==arguments[2]?arguments[2]:Object.keys(a.rollups).map(a=>`bucket.${(0,m.a)(a)} AS ${(0,m.a)(a)}`),{fillFrom:e,fillTo:f,interval:g}=D(a),h=Object.entries(a.rollups).map(a=>{let[b,d]=a;return`anyIf(${c(b,d)}, is_summary = 1) OVER () AS ${(0,m.a)(`summary_${b}`)}`}),i=Object.keys(a.rollups).map(a=>`bucket.${(0,m.a)(`summary_${a}`)} AS summary_${a}`);return`SELECT
  toNullable(bucket.timestamp) as timestamp,
  ${[...d,...i].join(",\n  ")}
FROM (
  SELECT
    *,
    ${h.join(",\n    ")}
  FROM ${b}
) AS bucket
WHERE bucket.is_summary = 0
ORDER BY bucket.timestamp
WITH FILL FROM ${e} TO ${f} STEP ${g}
INTERPOLATE (${Object.keys(a.rollups).map(a=>`summary_${a}`).join(", ")})`},P=b=>{let{rollupSelects:c,sourceP75Expression:d,sourceDatapointsExpression:e}=b,g=[...t("summary"),...c];if(!N||!d||!e)return`SELECT
  ${g.join(",\n  ")}
FROM summary AS summary
ORDER BY ${[`summary_${J} ${L}`,...p].join(", ")}
${p.length>0?`LIMIT ${a.limit}`:""}`;let h=f.filter(a=>"timestamp"!==a.outputRef).map(a=>a.outputRef),i=[...h.map(a=>(0,m.a)(a)),...Object.keys(a.rollups).map(a=>(0,m.a)(`summary_${a}`))],j=[`${(0,m.a)(`summary_${J}`)} ${L}`,...h.map(a=>(0,m.a)(a))].join(", ");return`SELECT
  ${i.join(",\n  ")}
FROM (
  SELECT
    *,
    row_number() OVER (
      PARTITION BY speedInsightsRating
      ORDER BY ${j}
    ) AS speedInsightsRatingRank
  FROM (
    SELECT
      ${g.join(",\n      ")},
      ${function(a){let{thresholds:b,valueExpression:c}=a,{good:d,poor:e}=b;return d<e?`multiIf(${c} <= ${d}, 'good', ${c} <= ${e}, 'improvable', 'poor')`:`multiIf(${c} >= ${d}, 'good', ${c} >= ${e}, 'improvable', 'poor')`}({thresholds:N.thresholds,valueExpression:d})} AS speedInsightsRating
    FROM summary AS summary
    WHERE ${e} > 0
      AND isFinite(${d})
  )
)
WHERE speedInsightsRatingRank <= ${a.limit}
ORDER BY speedInsightsRating, ${j}`};if(F&&!E){let b=aV(a.queryContext?.speedInsightsFormula),c=Array.from(new Set([...p,"resDeviceType"])),d=function(a,c){let d=arguments.length>2&&void 0!==arguments[2]&&arguments[2];return bm({includeDeviceType:!0,includeSummaryRows:d,includeTimestamp:c,name:a,dimensionGroupings:l,dimensionSelects:k,joinClause:j,timeBucketExpression:g,types:bq(b),filterSql:r,withExpressions:i})},e=(a,c)=>`
  ${c} as (
    SELECT
      *,
      ${bs(b)} AS scores
    FROM ${a}
    WHERE has(${(0,m.G)(bq(b))}, type)
  )`,f=function(a,c,d){let e=arguments.length>3&&void 0!==arguments[3]&&arguments[3];return`
  ${c} as (
    SELECT
      ${e?"is_summary,":""}
      ${d?"timestamp,":""}
      ${v}
      resDeviceType,
      ${bt(b)} AS resValues,
      sum(datapoints) AS datapoints
    FROM ${a}
    GROUP BY ${x(d,e,["resDeviceType"]).join(", ")}
    HAVING hasAll(groupArray(type), ${(0,m.G)(br(b))})
  )`},h=b=>Object.entries(a.rollups).map(a=>{let[c,d]=a;return`${bf(b,d)} AS summary_${c}`}),n=Object.entries(a.rollups).map(a=>{let[b,c]=a;return`${bf("bucket",c)} AS ${b}`}).join(",\n      "),o=Object.keys(a.rollups).map(a=>`ranked.summary_${a} AS summary_${a}`).join(",\n      "),q=[`summary_${J} ${L}`,...p].join(", "),s=N?.p75?a.rollups[N.p75]:void 0,w=N?.datapoints?a.rollups[N.datapoints]:void 0;if(a.summaryOnly)return u(`
WITH
${d("summary_metric_quantiles",!1)},
${e("summary_metric_quantiles","summary_scores")},
${f("summary_scores","summary",!1)}
${P({rollupSelects:h("summary"),sourceP75Expression:s?bf("summary",s):void 0,sourceDatapointsExpression:w?bf("summary",w):void 0})}
`);if(0===p.length){let b=Object.entries(a.rollups).map(a=>{let[b,c]=a;return`${bf("bucket",c)} AS ${b}`});return u(`
WITH
${d("metric_quantiles",!0,!0)},
${e("metric_quantiles","scores")},
${f("scores","combined",!0,!0)}
${O("combined",(a,b)=>bf("",b),b)}
`)}let{fillFrom:y,fillTo:z,interval:A}=D(a),B=c.join(", ");return u(`
WITH
${d("bucket_metric_quantiles",!0)},
${e("bucket_metric_quantiles","bucket_scores")},
${f("bucket_scores","bucket_res",!0)},
${d("summary_metric_quantiles",!1)},
${e("summary_metric_quantiles","summary_scores")},
${f("summary_scores","summary_res",!1)},
  ranked as (
    SELECT
      ${[...c,...h("summary")].join(",\n      ")}
    FROM summary_res summary
    ORDER BY ${q}
    ${p.length>0?`LIMIT ${a.limit}`:""}
  )
SELECT
  toNullable(bucket.timestamp) as timestamp,
  ${[...t("bucket"),n,o].filter(Boolean).join(",\n  ")}
FROM bucket_res bucket
INNER JOIN ranked USING (${B})
ORDER BY ${[`ranked.summary_${J} ${L}`,...p.map(a=>`bucket.${a}`),...Object.keys(a.rollups).filter(a=>a!==J).map(a=>`ranked.summary_${a}`),"bucket.timestamp"].join(", ")}
WITH FILL FROM ${y} TO ${z} STEP ${A}
`)}if(F){let c=aV(a.queryContext?.speedInsightsFormula),d=Array.from(new Set([...G,...bq(c)])),e=(a,d)=>`
  ${d} as (
    SELECT
      *,
      ${bs(c)} AS scores
    FROM (
      SELECT
        *,
        '${b}' AS resDeviceType
      FROM ${a}
    )
    WHERE has(${(0,m.G)(bq(c))}, type)
  )`,f=function(a,b,d){let e=arguments.length>3&&void 0!==arguments[3]&&arguments[3],f=x(d,e);return`
  ${b} as (
    SELECT
      ${e?"is_summary,":""}
      ${d?"timestamp,":""}
      ${v}
      ${bt(c)} AS resValues,
      sum(datapoints) AS datapoints
    FROM ${a}
    ${f.length>0?`GROUP BY ${f.join(", ")}`:""}
    HAVING hasAll(groupArray(type), ${(0,m.G)(br(c))})
  )`},g=function(a,b,c){let d=arguments.length>3&&void 0!==arguments[3]&&arguments[3];return`
  ${b} as (
    SELECT
      ${d?"is_summary,":""}
      ${c?"timestamp,":""}
      ${v}
      ${Object.entries(B).map(a=>{let[b,c]=a;return"values"===c.source?`toNullable(resValues[${a0[c.aggregation]}]) AS ${(0,m.a)(b)}`:`datapoints AS ${(0,m.a)(b)}`}).join(",\n      ")}
    FROM ${a}
  )`},h=function(a,b,c,d){let e=arguments.length>4&&void 0!==arguments[4]&&arguments[4],f=x(d,e),g=Object.keys(z).map(a=>`component.${(0,m.a)(a)} AS ${(0,m.a)(a)}`),h=Object.keys(B).map(a=>`res.${(0,m.a)(a)} AS ${(0,m.a)(a)}`),i=f.length>0?`${a} AS component`:`(SELECT *, 1 AS joinKey FROM ${a}) AS component`,j=f.length>0?`LEFT JOIN ${b} AS res USING (${f.join(", ")})`:`LEFT JOIN (SELECT *, 1 AS joinKey FROM ${b}) AS res USING (joinKey)`;return`
  ${c} as (
    SELECT
      ${e?"component.is_summary,":""}
      ${d?"component.timestamp,":""}
      ${w}
      ${[...g,...h].join(",\n      ")}
    FROM ${i}
    ${j}
  )`};return u(a.summaryOnly?`
WITH
${y("summary_metric_aggregates",!1,d)},
${H("summary_metric_aggregates","summary_component",!1)},
${e("summary_metric_aggregates","summary_scores")},
${f("summary_scores","summary_res_values",!1)},
${g("summary_res_values","summary_res",!1)},
${h("summary_component","summary_res","summary",!1)}
${P({rollupSelects:M("summary"),sourceP75Expression:N?.p75?`summary.${(0,m.a)(N.p75)}`:void 0,sourceDatapointsExpression:N?.datapoints?`summary.${(0,m.a)(N.datapoints)}`:void 0})}
`:`
WITH
${y("metric_aggregates",!0,d,!0)},
${H("metric_aggregates","component_values",!0,!0)},
${e("metric_aggregates","scores")},
${f("scores","res_values",!0,!0)},
${g("res_values","res_values_pivoted",!0,!0)},
${h("component_values","res_values_pivoted","combined",!0,!0)}
${O("combined",a=>(0,m.a)(a))}
`)}return u(a.summaryOnly?`
WITH
${y("summary_metric_aggregates",!1,G)},
${H("summary_metric_aggregates","summary",!1)}
${P({rollupSelects:M("summary"),sourceP75Expression:N?.p75?`summary.${(0,m.a)(N.p75)}`:void 0,sourceDatapointsExpression:N?.datapoints?`summary.${(0,m.a)(N.datapoints)}`:void 0})}
`:`
WITH
${y("metric_aggregates",!0,G,!0)},
${H("metric_aggregates","combined",!0,!0)}
${O("combined",a=>(0,m.a)(a))}
`)}storedDimensions(){return["projectId",...this.dimensions.filter(a=>{let b=o.$[a];return(0,o.u)(b)&&!(0,o.R)(b)})]}materializationSql(a){let b=this.storedDimensions().map(a=>{let b=this.datasourceColumnNames[a]??a,c=b===a?a:`${b} AS ${a}`;return`    ${c},`}).join("\n"),c=this.materializationGroupByColumns.map((a,b)=>b===this.materializationGroupByColumns.length-1?`    ${a}`:`    ${a},`).join("\n");return`  SELECT
    toStartOfHour(timestamp) AS timestamp,
${b}
    type,
    quantilesTDigestState(0.75, 0.9, 0.95, 0.99)(value) AS values,
    countState() AS datapoints,
    sumState(toUInt64(value <= ${bl("good")})) AS goodDatapoints,
    sumState(toUInt64(value > ${bl("good")} AND value <= ${bl("poor")})) AS improvableDatapoints,
    sumState(toUInt64(value > ${bl("poor")})) AS poorDatapoints
  FROM ${this.tinybirdDatasource}
  WHERE ${a}
    AND type IN ${(0,m.G)(aX)}
    AND value >= 0
  GROUP BY
${c}`}buildBackfillSchema(a,b){for(let c of[a,b])if(!Number.isFinite(c.getTime())||c.getTime()%36e5!=0)throw Error("Backfill bounds must be valid whole UTC hours");let c=new Date(`${this.materializationStartSql.replace(" ","T")}Z`);if(!Number.isFinite(c.getTime())||a>=b||b>c)throw Error("Backfill requires start < end <= materialization start");let d=a.toISOString().slice(0,19).replace("T"," "),e=b.toISOString().slice(0,19).replace("T"," ");return{filename:`backfill_${this.tinybirdMaterialization}.pipe`,contents:`
NODE backfill
SQL >
${this.materializationSql(`timestamp >= toDateTime('${d}', 'UTC')
    AND timestamp < toDateTime('${e}', 'UTC')`)}

TYPE MATERIALIZED
DATASOURCE ${this.tinybirdMaterialization}
`}}buildSchemas(){let a=this.storedDimensions().map(a=>{let b=o.$[a];if(!(0,o.u)(b))throw Error(`Cannot materialize joined dimension '${a}'`);return`    ${a} ${b.storageType}${"projectId"===a?"":" DEFAULT ''"},`}).join("\n"),b=`
NODE materialization
SQL >
${this.materializationSql(`timestamp >= toDateTime('${this.materializationStartSql}', 'UTC')`)}

TYPE MATERIALIZED
DATASOURCE ${this.tinybirdMaterialization}
`,c=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >
    timestamp DateTime('UTC'),
${a}
    type LowCardinality(String),
    values AggregateFunction(quantilesTDigest(0.75, 0.9, 0.95, 0.99), Float32),
    datapoints AggregateFunction(count),
    goodDatapoints AggregateFunction(sum, UInt64),
    improvableDatapoints AggregateFunction(sum, UInt64),
    poorDatapoints AggregateFunction(sum, UInt64)

ENGINE "AggregatingMergeTree"
ENGINE_PARTITION_KEY "toYYYYMM(timestamp)"
ENGINE_SORTING_KEY "${this.sortingKey}"
ENGINE_TTL toDateTime(timestamp) + ${(0,m.W)(this.retention)}${this.sharedWith&&this.sharedWith.length>0?`
SHARED_WITH >
    ${this.sharedWith.join("\n    ")}`:""}
`,d=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
  %
  {{ max_threads(Int32(threads, 16)) }}

  SELECT *
  FROM ${this.tinybirdMaterialization}
  WHERE timestamp >= {{ DateTime(startTime, required=True) }} AND timestamp < {{ DateTime(endTime, required=True) }}
${t}
  AND ${u("projectIds","ownerId",!0).trimEnd()}
`;return[{filename:`pipes/${this.tinybirdPipe}.pipe`,contents:b},{filename:`datasources/${this.tinybirdMaterialization}.datasource`,contents:c},{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:d}]}};function a6(a){let b=(b,c)=>new a5({...a,dimensions:[...a3,b],materializationGroupByColumns:[...a4,b],name:c,sortingKey:`${a1}, ${b}, browserEngine`});return{hourly:new a5(a),overview:new a5({...a,dimensions:a3,materializationGroupByColumns:a4,name:"overview",sortingKey:`${a1}, browserEngine`}),country:b("country","country"),route:b("route","route"),path:b("requestPath","path")}}var a7=a6({sharedWith:[ao]}),a8=a7.hourly,a9=a7.overview,ba=a7.country,bb=a7.route,bc=a7.path,bd=a6({tinybirdWorkspace:ao,tinybirdDatasource:"speed_insights__v1",tinybirdReadTokens:ap,materializationStartSql:aq});function be(a,b){let c=arguments.length>2&&void 0!==arguments[2]&&arguments[2];if(a.filter){if(!bh(a))return;let c=bi(a.filter);for(let a of aZ){if(c===bj(aY[a]))return{metric:a,source:"datapoints"};if(b){if(c===bk(a,b,"good"))return{metric:a,source:"goodDatapoints"};if(c===bk(a,b,"improvable"))return{metric:a,source:"improvableDatapoints"};if(c===bk(a,b,"poor"))return{metric:a,source:"poorDatapoints"}}}return}if("count"===a.measure&&"sum"===a.aggregation)return c?{metric:"RES",source:"datapoints"}:void 0;if("res"===a.measure){let b=a.aggregation;if(void 0===a0[b])return;return{metric:"RES",source:"values",aggregation:b}}let d=a$[a.measure];if(!d)return;let e=a.aggregation;if(void 0!==a0[e])return{metric:d,source:"values",aggregation:e}}function bf(a,b){let c=a?`${a}.`:"";if("count"===b.measure&&"sum"===b.aggregation)return`${c}datapoints`;if("res"===b.measure){let a=a0[b.aggregation];if(void 0!==a)return`${c}resValues[${a}]`}throw Error(`Unsupported RES rollup: ${b.measure}/${b.aggregation}`)}function bg(a){return"res"===a.measure&&void 0!==a0[a.aggregation]}function bh(a){return!!("count"===a.measure&&"sum"===a.aggregation&&a.filter)}function bi(a){return a.replace(/\s+/g," ").trim()}function bj(a){return`${a} ne null`}function bk(a,b,c){let d=aY[a],{good:e,poor:f}=a_[a][b];return"good"===c?`${d} le ${e}`:"improvable"===c?`${d} gt ${e} and ${d} le ${f}`:`${d} gt ${f}`}function bl(a){return`multiIf(${aX.map(b=>{let c=a_[b];return`type = '${b}', if(deviceType = 'desktop', ${c.desktop[a]}, ${c.mobile[a]})`}).join(", ")}, 0)`}function bm(a){let{includeDeviceType:b,includeRatingCounts:c,includeSummaryRows:d=!1,includeTimestamp:e,name:f,dimensionGroupings:g,dimensionSelects:h,joinClause:i,timeBucketExpression:j,types:k,filterSql:l,withExpressions:n}=a,o=T(l,k.length>0?`type IN ${(0,m.G)(k)}`:null),p=[...e?["timestamp"]:[],...g,...b?["resDeviceType"]:[],"type"],q=p.filter(a=>"timestamp"!==a),r=["quantilesTDigestMerge(0.75, 0.9, 0.95, 0.99)(values) AS values","countMerge(datapoints) AS datapoints",...c?["sumMerge(goodDatapoints) AS goodDatapoints","sumMerge(improvableDatapoints) AS improvableDatapoints","sumMerge(poorDatapoints) AS poorDatapoints"]:[]].map((a,b,c)=>b===c.length-1?a:`${a},`).join("\n      ");return`
  ${f} as (
    ${n.length>0?`WITH ${n.map(a=>a.rawExpression).join(",\n      ")}`:""}
    SELECT
      ${e?`${j} AS timestamp,`:""}
      ${d?"grouping(timestamp) AS is_summary,":""}
      ${h.map(a=>`${a},`).join("\n      ")}
      ${b?"deviceType AS resDeviceType,\n      ":""}type,
      ${r}
    FROM _ aggregated
    ${i}
    ${o}
    ${d?`GROUP BY GROUPING SETS ((${p.join(", ")}), (${q.join(", ")}))`:`GROUP BY ${p.join(", ")}`}
  )`}function bn(a){if(a.filter)return function a(b){if(b){if((0,e.isLogicalExpression)(b)){if("and"!==b.operator)return;return a(b.left)??a(b.right)}if((0,e.isComparisonExpression)(b))return"eq"===b.operator&&bo(b.left)?bp(b.right):void 0;if((0,e.isInExpression)(b)){let[a]=b.right.values;return bo(b.left)&&1===b.right.values.length&&void 0!==a?bp(a):void 0}}}((0,e.parse)(a.filter))}function bo(a){return"identifier"in a&&"deviceType"===a.identifier}function bp(a){if("value"in a&&"string"==typeof a.value)return"desktop"===a.value||"mobile"===a.value?a.value:void 0}function bq(a){return a.metrics.map(a=>{let{metric:b}=a;return b})}function br(a){return a.metrics.filter(a=>{let{required:b}=a;return b}).map(a=>{let{metric:b}=a;return b})}function bs(a){let b=bu(a,"location"),c=bu(a,"shape");return`arrayMap(v -> round(100 * (1 - (0.5 * (1 + erf((ln(v) - (${b})) / (sqrt(2) * (${c}))))))), values)`}function bt(a){let b=br(a);return`tupleElement(
        length(groupArray(type)) = length(${(0,m.G)(b)})
          ? ${bv({formula:a,weightField:"staticWeight"})}
          : ${bv({formula:a,weightField:"weight"})},
        2
      )`}function bu(a,b){return`multiIf(${Object.entries(a.thresholds).map(a=>{let[c,d]=a,e="location"===b?d.desktopLocation??d.location:d.desktopShape??d.shape;return`type = '${c}', if(resDeviceType = 'desktop', ${e}, ${d[b]})`}).join(", ")}, 0)`}function bv(a){let{formula:b,weightField:c}=a,d=b.metrics.map(a=>a[c]);return`sumMap([1, 2, 3, 4], arrayMap(x -> round(x * transform(type, ${(0,m.G)(bq(b))}, ${(0,m.G)(d)}, 0.0)), scores))`}bd.overview,bd.country,bd.route,bd.path,bd.hourly;var bw=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_tag_state_lookup",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          ownerId String,
          projectId String,
          customerEnv String,
          requestPath String,
          region String,
          cacheState String,
          tags Array(String),
          vercelId String,
          lastModifiedUnix UInt64,
          route String,
          triggeringTag String
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,
      getSubcolumn(data_json, 'projectId') as projectId,

      -- Dimensions
      getSubcolumn(data_json, 'customerEnv') :: LowCardinality(String) as environment,
      getSubcolumn(data_json, 'requestPath') as requestPath,
      getSubcolumn(data_json, 'region') :: LowCardinality(String) as region,
      getSubcolumn(data_json, 'cacheState') :: LowCardinality(String) as cacheState,
      getSubcolumn(data_json, 'tags') as tags,
      getSubcolumn(data_json, 'vercelId') as requestId,
      getSubcolumn(data_json, 'lastModifiedUnix') :: UInt32 as lastModifiedUnix,
      getSubcolumn(data_json, 'route') as route,
      getSubcolumn(data_json, 'triggeringTag') as triggeringTag

  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'TAG_STATE_LOOKUP'`,tinybirdDatasource:"tag_state_lookup_v1",tinybirdEndpoint:"ep_tag_operation_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"toStartOfHour(timestamp), projectId, environment",tinybirdReadTokens:an,event:"tagOperation",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},{name:"environment",storageType:"String"},{queryable:!1,column:"region",storageType:"String"},{name:"requestPath",storageType:"String"},{queryable:!1,column:"tags",storageType:"Array(String)"},{name:"tagName",derivationSql:"arrayJoin(tags)"},{queryable:!1,column:"cacheState",storageType:"LowCardinality(String)"},{name:"cacheHitState",derivationSql:"multiIf(cacheState = 'fresh', 'HIT', cacheState = 'stale-while-revalidate', 'STALE', 'unknown')"},{name:"requestId",storageType:"String"},{queryable:!1,column:"lastModifiedUnix",storageType:"UInt32"},{name:"route",storageType:"String"},{name:"triggeringTag",storageType:"String"}],measures:[],retention:{days:92}}),bx=new class{constructor(a){this.event=a.event,this.tinybirdWorkspace=a.tinybirdWorkspace,this.rawDatasource=a.rawDatasource,this.lastValueDatasource=a.lastValueDatasource,this.lastValueGranularity=a.lastValueGranularity,this.lastValuePartitionKey=a.lastValuePartitionKey,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.retention=a.retention,this.dataStart=a.dataStart}canServe(a){return!a.whereSql&&!a.summaryOnly&&"top_by_summary"===a.limitRanking&&"truncate"===a.tailRollup&&(0,i.T)({spec:{allowedDimensions:["projectId","environment","cacheApi"],allowedMeasures:["cacheCapacityBytes","cacheSizeBytes","cacheEntries"],allowedEvents:[this.event],oldestStartTime:this.retention,oldestStartDate:this.dataStart,allowedAggregations:f.x,minimumGranularity:this.lastValueGranularity},query:a})}buildQuery(a){let b={...a.rollups},c=a.orderBy??Object.keys(a.rollups)[0],d=q(a),e=`
WITH
  shard_values as (
      SELECT
        timestamp,
        projectId,
        environment,
        if(origin = 'RUNTIME_CACHE', 'runtimeCache', 'dataCache') as cacheApi,
        namespaceShardKey,
        argMaxMerge(namespaceShardUsedSize) as namespaceShardUsedSize,
        argMaxMerge(namespaceShardSize) as namespaceShardSize,
        argMaxMerge(namespaceShardItemCount) as namespaceShardItemCount
      FROM _
      WHERE timestamp >= ${(0,m.J)(a.startTime)} - INTERVAL 3 DAYS AND timestamp < ${(0,m.J)(a.endTime)}${a.filter?`
          AND (${(0,m.U)(a.filter)})`:""}
      GROUP BY projectId, environment, cacheApi, namespaceShardKey, timestamp
      ORDER BY projectId, environment, cacheApi, namespaceShardKey, timestamp WITH FILL
        TO ${(0,m.J)(a.endTime)} STEP ${(0,m.W)(this.lastValueGranularity)}
        INTERPOLATE (namespaceShardUsedSize, namespaceShardSize, namespaceShardItemCount)
  ),
  item_values as (
      SELECT
        timestamp,
        projectId,
        environment,
        cacheApi,
        sum(namespaceShardUsedSize) as namespaceShardUsedSize,
        sum(namespaceShardSize) as namespaceShardSize,
        sum(namespaceShardItemCount) as namespaceShardItemCount
      FROM shard_values
      GROUP BY projectId, environment, cacheApi, timestamp
  ),
  grouped as (
    SELECT
      timestamp,
      ${a.groupBy.map(a=>`${a}, `).join("")}
      ${Object.entries(b).map(a=>{let[b,c]=a;return`${this.aggregationExpression(c)} AS ${b}`}).join(",\n    ")}
    FROM item_values
    WHERE timestamp = toStartOfInterval(timestamp, ${(0,m.W)(a.granularity)})
      AND timestamp >= ${(0,m.J)(a.startTime)} AND timestamp < ${(0,m.J)(a.endTime)}
    GROUP BY ${a.groupBy.map(a=>`${a}, `).join("")}timestamp
  )
SELECT
  timestamp,
  ${a.groupBy.map(a=>`toNullable(${a}) as ${a},`).join("\n  ")}
  ${Object.entries(a.rollups).map(b=>{let[c,{aggregation:d}]=b;return`${G(a,{value:c,aggregation:d})} as ${c}`}).join(",\n  ")},
  ${J(a,{partitionBy:a.groupBy.map(a=>`grouped.${a}`)})}
FROM grouped
ORDER BY summary_${c} ${d}, timestamp${a.groupBy.map(a=>`, ${a}`).join("")}
${B(a,{enabled:a.groupBy.length>0,by:a.groupBy.join(",")})}
`;return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:e,params:K(a)}}valueColumn(a){switch(a.measure){case"cacheSizeBytes":return"namespaceShardUsedSize";case"cacheEntries":return"namespaceShardItemCount";case"cacheCapacityBytes":return"namespaceShardSize";default:throw Error(`Unknown measure: ${a.measure} in ${JSON.stringify(a)}`)}}aggregationExpression(a){let b=a.filter?(0,m.U)(a.filter):void 0;return H(a,{ifExpression:b,expression:this.valueColumn(a)})}buildSchemas(){let a=[],b=`
NODE materialization
SQL >
  SELECT
    toStartOfInterval(timestamp, ${(0,m.W)(this.lastValueGranularity)}) + ${(0,m.W)(this.lastValueGranularity)} AS timestamp,
    ownerId,
    projectId,
    environment,
    origin,
    namespaceShardKey,
    argMaxState(namespaceShardUsedSize, source.timestamp) as namespaceShardUsedSize,
    argMaxState(namespaceShardSize, source.timestamp) as namespaceShardSize,
    argMaxState(namespaceShardItemCount, source.timestamp) as namespaceShardItemCount
  FROM ${this.rawDatasource} source
  GROUP BY ownerId, projectId, timestamp, environment, origin, namespaceShardKey

TYPE MATERIALIZED
DATASOURCE ${this.lastValueDatasource}
    `;a.push({filename:`pipes/pipe_${this.lastValueDatasource}.pipe`,contents:b});let c=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >
    timestamp DateTime('UTC'),
    ownerId String,
    projectId String,
    environment LowCardinality(String),
    origin LowCardinality(String),
    namespaceShardKey String,
    namespaceShardUsedSize AggregateFunction(argMax, Int64, DateTime('UTC')),
    namespaceShardSize AggregateFunction(argMax, Int64, DateTime('UTC')),
    namespaceShardItemCount AggregateFunction(argMax, Int32, DateTime('UTC'))

ENGINE "AggregatingMergeTree"
ENGINE_PARTITION_KEY "${this.lastValuePartitionKey}"
ENGINE_SORTING_KEY "ownerId, projectId, timestamp, environment, origin, namespaceShardKey"
ENGINE_TTL toDateTime(timestamp) + ${(0,m.W)(this.retention)}`;a.push({filename:`datasources/${this.lastValueDatasource}.datasource`,contents:c});let d=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
  %
  {{ max_threads(Int32(threads, 16)) }}

  SELECT *
  FROM ${this.lastValueDatasource}
  WHERE ownerId = {{ String(ownerId, required=True) }} AND ${u("projectIds","ownerId")}
`;return a.push({filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:d}),a}}({tinybirdWorkspace:am,tinybirdReadTokens:an,tinybirdEndpoint:"ep_data_cache_state_v2",rawDatasource:"vdc_item_operation_raw_v1",lastValueDatasource:"data_cache_state_v2",lastValueGranularity:{minutes:5},lastValuePartitionKey:"toYYYYMM(timestamp)",retention:{days:90},event:"dataCacheState"}),by=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_blob_operation_raw",tinybirdPipeQuery:`
  -- Keep the specialized simpleJSON extractors here: this pipe scans the high-volume
  -- shared usage source, and a single JSONExtract Tuple was ~42x slower per source row.
  WITH
    simpleJSONExtractBool(data, 'cacheHit') as cacheHit
  SELECT
      at as timestamp,
      simpleJSONExtractString(data, 'ownerId') as ownerId,
      simpleJSONExtractString(data, 'projectId') as projectId,

      -- Dimensions
      name as eventSource,
      multiIf(
        name = 'BLOB_LIST' or name = 'BLOB_LIST_BETA', 'list',
        name = 'BLOB_HEAD' or name = 'BLOB_HEAD_BETA', 'head',
        name = 'BLOB_PUT' or name = 'BLOB_PUT_BETA', 'put',
        name = 'BLOB_DEL' or name = 'BLOB_DEL_BETA', 'del',
        name = 'BLOB_COPY' or name = 'BLOB_COPY_BETA', 'copy',
        name = 'BLOB_MPU_CREATE' or name = 'BLOB_MPU_CREATE_BETA', 'mpuCreate',
        name = 'BLOB_MPU_UPLOAD_PART' or name = 'BLOB_MPU_UPLOAD_PART_BETA', 'mpuUploadPart',
        name = 'BLOB_MPU_COMPLETE' or name = 'BLOB_MPU_COMPLETE_BETA', 'mpuComplete',
        name = 'BLOB_STORE_CREATED', 'storeCreate',
        name = 'BLOB_TTL_ADDED', 'ttl',
        (name = 'BLOB_DATA_TRANSFER' or name = 'BLOB_DATA_TRANSFER_BETA') and cacheHit = false, 'download',
        ''
      ) :: LowCardinality(String) as operation,
      simpleJSONExtractString(data, 'storeId') as storeId,

      -- Measures
      if(simpleJSONHas(data, 'bytesWritten'), simpleJSONExtractInt(data, 'bytesWritten'), -1) :: Int64 as bytesWritten
  FROM Vercel_Shared.hfi_usage_facts_v2
  -- One row per billed operation: a TTL bills one advanced operation per started 60 days.
  ARRAY JOIN range(if(name = 'BLOB_TTL_ADDED', greatest(simpleJSONExtractInt(data, 'operations'), 1), 1)) AS billedOperation
  WHERE
    (name in (
      'BLOB_LIST', 'BLOB_HEAD', 'BLOB_PUT', 'BLOB_DEL', 'BLOB_COPY', 'BLOB_MPU_CREATE', 'BLOB_MPU_UPLOAD_PART', 'BLOB_MPU_COMPLETE',
      'BLOB_LIST_BETA', 'BLOB_HEAD_BETA', 'BLOB_PUT_BETA', 'BLOB_DEL_BETA', 'BLOB_COPY_BETA', 'BLOB_MPU_CREATE_BETA', 'BLOB_MPU_UPLOAD_PART_BETA', 'BLOB_MPU_COMPLETE_BETA',
      'BLOB_STORE_CREATED', 'BLOB_TTL_ADDED'
    ))
    or (name in ('BLOB_DATA_TRANSFER', 'BLOB_DATA_TRANSFER_BETA') and cacheHit = false)
  `,tinybirdDatasource:"blob_operation_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"toStartOfHour(timestamp), storeId, projectId, operation",tinybirdEndpoint:"ep_blob_operation_raw_v1",tinybirdReadTokens:an,event:"blobOperation",determineScopeBy:"store",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{queryable:!1,column:"projectId",storageType:"String"},{name:"storeId",storageType:"String"},{name:"storeName",joinOnColumn:"storeId",table:a=>(0,o.q)(a)},{queryable:!1,column:"eventSource",storageType:"LowCardinality(String)"},{name:"blobOperationType",column:"operation",storageType:"LowCardinality(String)"},{name:"blobOperationLevel",derivationSql:"if(operation in ('del', 'head', 'download'), 'simple', 'advanced')"}],measures:[{queryable:!1,column:"bytesWritten",storageType:"Int64"}],retention:{days:92}}),bz=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_bot_id_check_raw",tinybirdPipeQuery:`
    WITH
        JSONExtract(data, 'Tuple (
            ownerId String,
            projectId String,
            deploymentId String,
            host String,
            path String,
            ipAddress String,
            userAgent String,
            checkResult String,
            checkDurationInMs Float64,
            deepAnalysisCheck Bool,
            targetPath String,
            ipCountry String,
            ipAsName String,
            ipAsNumber String,
            ipCity String,
            referer String,
            ja4 String
        )') AS data_json
    SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,
      getSubcolumn(data_json, 'projectId') as projectId,
      getSubcolumn(data_json, 'deploymentId') as deploymentId,
      getSubcolumn(data_json, 'host') as host,
      getSubcolumn(data_json, 'path') as path,
      getSubcolumn(data_json, 'ipAddress') as ipAddress,
      getSubcolumn(data_json, 'userAgent') as userAgent,
      getSubcolumn(data_json, 'checkResult') as checkResult,
      getSubcolumn(data_json, 'checkDurationInMs') :: Float32 as checkDurationInMs,
      getSubcolumn(data_json, 'deepAnalysisCheck') as deepAnalysisCheck,
      getSubcolumn(data_json, 'targetPath') as targetPath,
      getSubcolumn(data_json, 'ipCountry') as ipCountry,
      getSubcolumn(data_json, 'ipAsName') as ipAsName,
      getSubcolumn(data_json, 'ipAsNumber') as ipAsNumber,
      getSubcolumn(data_json, 'ipCity') as ipCity,
      getSubcolumn(data_json, 'referer') as referer,
      getSubcolumn(data_json, 'ja4') as ja4
    FROM Vercel_Shared.hfi_usage_facts_v2
    where name = 'BOT_ID_CHECK'
  `,tinybirdDatasource:"bot_id_check_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"projectId, toStartOfHour(timestamp), checkResult, path",tinybirdEndpoint:"ep_bot_id_check_raw_v1",tinybirdReadTokens:an,event:"botIdCheck",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},{name:"projectName",joinOnColumn:"projectId",table:a=>(0,o.x)(a)},{queryable:!1,column:"deploymentId",storageType:"String"},{name:"requestHostname",column:"host",storageType:"String"},{name:"requestPath",column:"path",storageType:"String"},{name:"clientIp",column:"ipAddress",storageType:"String"},{name:"clientUserAgent",column:"userAgent",storageType:"String"},{name:"botCheckResult",column:"checkResult",storageType:"LowCardinality(String)"},{name:"deepAnalysisCheck",column:"deepAnalysisCheck",storageType:"UInt8"},{name:"route",column:"targetPath",storageType:"String"},{name:"clientIpCountry",column:"ipCountry",storageType:"LowCardinality(String)"},{name:"asnName",column:"ipAsName",storageType:"LowCardinality(String)"},{name:"asnId",column:"ipAsNumber",storageType:"LowCardinality(String)"},{queryable:!1,column:"ipCity",storageType:"LowCardinality(String)"},{name:"referrerUrl",column:"referer",storageType:"String"},{name:"clientJa4Digest",column:"ja4",storageType:"String"}],measures:[{name:"botCheckDurationMs",column:"checkDurationInMs",storageType:"Float32"}],retention:"forever"}),bA=function(a){let{dimensions:b,retention:c,granularity:d,specialName:e,dataStart:f,extraCanServe:h,sharedWith:i}=a,j=e||`by_${b.filter(a=>"environment"!==a).map(g.w).join("_")}`;return new W({tinybirdDatasource:"function_execution_raw_v1",tinybirdMaterialization:`function_execution_${j}_${(0,n.L)(d)}_v1`,tinybirdPipe:`pipe_function_execution_${j}_${(0,n.L)(d)}_v1`,tinybirdEndpoint:`ep_function_execution_${j}_${(0,n.L)(d)}_v1`,tinybirdWorkspace:am,tinybirdReadTokens:an,sharedWith:i,event:"functionExecution",dimensions:b,measurements:[{name:"billedDurationMs"},{name:"cpuThrottleMs"},{name:"fotInBytes"},{name:"fotOutBytes"},{name:"requestDurationMs"},{name:"waitUntilDurationMs"},{name:"functionCpuTimeMs"},{name:"functionCpuTimeInitMs"},{name:"peakMemoryMb"},{name:"provisionedMemoryMb"},{name:"ttfbMs"},{name:"count"}],aggregations:["sum","persecond","percent","min","max","avg","p50","p75","p90","p95","p99"],retention:c,granularity:d,dataStart:f,extraCanServe:h,datasourceColumnNames:{requestHostname:"requestHost",requestMethod:"requestMethod",referrerUrl:"referer",httpStatus:"statusCode",clientIp:"publicIp",clientUserAgent:"userAgent",errorCode:"errorCategory",edgeNetworkRegion:"vercelRegion",functionRegion:"lambdaRegion",ttfbMs:"timeToFirstByte",functionCpuTimeMs:"newCpuTime",functionCpuTimeInitMs:"newCpuTimeInit",functionDurationMs:"billedDurationMs",peakMemoryMb:"maxMemoryUsed",provisionedMemoryMb:"lambdaMemorySize",fotOutBytes:"egressBytes",fotInBytes:"ingressBytes",cpuThrottleMs:"throttledDuration",functionStartType:"startType"},includeP50InDatasource:!1})}({dimensions:["cause","environment","route","errorCode","runtime","pathType","httpStatus","functionRegion","requestMethod","middlewareAction","functionStartType","requestHostname","deploymentId"],specialName:"overall",retention:{days:92},granularity:{minutes:15},sharedWith:["Vercel_Shared"],dataStart:new Date("2025-06-20 13:00:00 UTC")}),bB=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_blob_data_transfer_raw_v2",tinybirdPipeQuery:`
  SELECT
    timestamp,
    project_id as projectId,
    request_id as requestId,
    path_type as pathType,
    request_path as requestPath,
    referrer_url as referrerUrl,
    referrer_hostname as referrerHostname,
    request_method as requestMethod,
    http_status as httpStatus,
    edge_region as edgeNetworkRegion,
    cache as cacheResult,
    hit_state as cacheHitState,
    hit_level as cacheHitLevel,
    client_ip as clientIp,
    client_ip_country as clientIpCountry,
    client_user_agent as clientUserAgent,
    owner_id as ownerId,
    store_id as storeId,

    -- Measures
    toInt32OrDefault(bdt_out_bytes::Int32, -1::Int32) as bdtOutBytes

  FROM proxy_response_raw
  WHERE pathType = 'blob' and timestamp > '2025-06-05 13:20:00'
  `,tinybirdDatasource:"blob_data_transfer_raw",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"storeId, toStartOfHour(timestamp), requestPath",tinybirdEndpoint:"ep_blob_data_transfer_raw",tinybirdReadTokens:an,event:"blobDataTransfer",determineScopeBy:"store",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{queryable:!1,column:"projectId",storageType:"String"},{name:"storeId",storageType:"String"},{name:"storeName",joinOnColumn:"storeId",table:a=>(0,o.q)(a)},{name:"requestMethod",storageType:"LowCardinality(String)"},{name:"requestPath",storageType:"String"},{name:"requestId",storageType:"String"},{name:"referrerUrl",storageType:"String"},{name:"referrerHostname",storageType:"String"},{name:"httpStatus",storageType:"Int16"},{name:"edgeNetworkRegion",storageType:"LowCardinality(String)"},{name:"cacheResult",storageType:"LowCardinality(String)"},{name:"cacheHitState",storageType:"LowCardinality(String)"},{name:"cacheHitLevel",storageType:"LowCardinality(String)"},{name:"clientIp",storageType:"String"},{name:"clientIpCountry",storageType:"String"},{name:"clientUserAgent",storageType:"String"},{name:"pathType",storageType:"LowCardinality(String)"}],measures:[{name:"bdtOutBytes",storageType:"Int32"}],retention:{days:92}}),bC=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_ai_gateway_request_v3",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          projectId String,
          ownerId String,
          gatewayApiKeyId String,
          authMethod String,
          referringSiteUrl String,
          referringSiteName String,
          environment String,
          deploymentId String,
          gatewayModelId String,
          model String,
          modelType String,
          servedSpeed String,
          provider String,
          currency String,
          marketCostCurrency String,
          inputCostPerTokenCurrency String,
          outputCostPerTokenCurrency String,
          cachedInputTokensCostCurrency String,
          cacheCreationInputTokensCostCurrency String,
          cacheCreation1hInputTokensCostCurrency String,
          surchargeCostCurrency String,
          gatewayCostCurrency String,
          addedCreditCard Nullable(Bool),
          isFreeTier Nullable(Bool),
          isByok Nullable(Bool),
          isPrivateModel Nullable(Bool),
          isStreaming Nullable(Bool),
          isRequestZdr Nullable(Bool),
          hipaaRequested Nullable(Bool),
          quotaRequested Nullable(Bool),
          evaluationFallbackConfigured Nullable(Bool),
          evaluationFallbackTriggered Nullable(Bool),
          evaluationFallbackStage String,
          quotaEntityId String,
          quotaEntityType String,
          generationId String,
          gatewayRequestId String,
          finishReason String,
          userId String,
          spendAttribution String,
          tags String,
          userAgent String,
          codingAgent String,
          requestApiFormat String,
          vmcModelId String,
          vmcKind String,
          vmcByokCredentialIds String,
          vmcProviderOrder String,
          vmcProviderOnly String,
          vmcInferenceRegion String,
          routerSelector String,
          routerCandidates String,
          routerExcluded Nullable(String),
          routerPruned Nullable(String),
          routerAttempts Nullable(String),
          routerPrunedProviders Nullable(String),
          requestProviderOnly String,
          requestProviderOrder String,
          requiredCapabilities String,
          appliedPremiums String,
          appliedRuleIds String,
          sortOption String,
          byokCredentialId String,
          region String,
          teamSlug String,
          teamName String,
          teamPlanType String,
          billingStatus String,
          serviceTier String,
          vercelId String,
          sessionId String,
          ipAddress String,
          geoCountry String,
          geoCountryRegion String,
          geoCity String,
          contentCaptureStatus String,
          contentCaptureInputs Nullable(String),
          contentCaptureOutputs Nullable(String),
          transcriptStatus String,
          transcriptInputs Nullable(String),
          transcriptOutputs Nullable(String),
          inferenceEndpointSlug String,
          inferenceScope String,
          inferenceGeoRegion String,
          inferenceProviderRegion String,
          requestedInferenceRegion String,
          isNoFallbackInference Nullable(Bool),
          noFallbackInferenceUsageKind String,
          cost Nullable(String),
          amount String,
          marketCost Nullable(String),
          inputCostPerToken Nullable(String),
          inputListCostPerToken Nullable(String),
          inputTokens Int64,
          outputCostPerToken Nullable(String),
          outputListCostPerToken Nullable(String),
          outputTokens Int64,
          cachedInputTokens Int64,
          cachedInputListTokensCost Nullable(String),
          cacheCreationInputTokens Int64,
          cacheCreationInputListTokensCost Nullable(String),
          cacheCreation1hInputTokens Nullable(Int64),
          cacheCreation1hInputTokensCost Nullable(String),
          reasoningTokens Int64,
          imageInputTokens Nullable(Int64),
          audioInputTokens Nullable(Int64),
          videoInputTokens Nullable(Int64),
          audioOutputTokens Nullable(Int64),
          audioOutputTokensCost Nullable(String),
          audioOutputTokensCostCurrency String,
          webSearchCallCount Nullable(Int64),
          googleMapsSearchCallCount Nullable(Int64),
          gatewayToolCallCount Nullable(Int64),
          gatewayToolCallCost Nullable(String),
          gatewayTimestamp Int64,
          requestDurationMs Int64,
          gatewayOverheadMs Nullable(Int64),
          timeToFirstTokenMs Int64,
          timeToFirstReasoningTokenMs Nullable(Int64),
          timeToFirstTextTokenMs Nullable(Int64),
          timeToFirstToolCallTokenMs Nullable(Int64),
          tokenThroughput Int64,
          responseStatusCode Int64,
          internalResponseStatusCode Nullable(Int64),
          rerankingQueryCount Nullable(Int64),
          imageCount Nullable(Int64),
          videoCount Nullable(Int64),
          videoDurationSeconds Nullable(Float64),
          transcriptionInputDurationSeconds Nullable(Float64),
          realtimeSessionDurationSeconds Nullable(Float64),
          videoResolution String,
          videoAspectRatio String,
          videoFps Nullable(Int64),
          realtimeClientMessageCount Nullable(Int64),
          zdrCost Nullable(String),
          regionPinningCost Nullable(String),
          regionalHostingCost Nullable(String),
          noFallbackInferenceCost Nullable(String),
          reportingWriteCost Nullable(String),
          providerAllowlistCost Nullable(String),
          modelAllowlistCost Nullable(String),
          quotaWriteCost Nullable(String),
          surchargeCost Nullable(String),
          gatewayCost Nullable(String),
          piiRedactionApplied Nullable(Bool),
          piiRedactedEntityCount Nullable(Int64),
          moderationApplied Nullable(Bool),
          moderationPolicy String,
          moderationResult String,
          piiRedactionLatencyMs Nullable(Int64),
          moderationLatencyMs Nullable(Int64),
          quotaEntitiesMetered String,
          clientSessionId String,
          clientSessionIdSource String,
          affinityOutcome String,
          affinityPinnedProvider String,
          affinityDisplacedProvider String
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'projectId') as projectId,
      getSubcolumn(data_json, 'ownerId') as ownerId,
      getSubcolumn(data_json, 'gatewayApiKeyId') as keyId,
      getSubcolumn(data_json, 'authMethod') :: LowCardinality(String) as authMethod,
      -- Dimensions
      getSubcolumn(data_json, 'referringSiteUrl') as referrerUrl,
      getSubcolumn(data_json, 'referringSiteName') as appName,
      getSubcolumn(data_json, 'environment') as environment,
      getSubcolumn(data_json, 'deploymentId') as deploymentId,
      getSubcolumn(data_json, 'gatewayModelId') :: LowCardinality(String) as gatewayModelId,
      getSubcolumn(data_json, 'model') :: LowCardinality(String) as model,
      getSubcolumn(data_json, 'modelType') :: LowCardinality(String) as modelType,
      getSubcolumn(data_json, 'servedSpeed') :: LowCardinality(String) as servedSpeed,
      getSubcolumn(data_json, 'provider') :: LowCardinality(String) as provider,
      getSubcolumn(data_json, 'currency') :: LowCardinality(String) as currency,
      getSubcolumn(data_json, 'marketCostCurrency') :: LowCardinality(String) as marketCostCurrency,
      getSubcolumn(data_json, 'inputCostPerTokenCurrency') :: LowCardinality(String) as inputCostPerTokenCurrency,
      getSubcolumn(data_json, 'outputCostPerTokenCurrency') :: LowCardinality(String) as outputCostPerTokenCurrency,
      getSubcolumn(data_json, 'cachedInputTokensCostCurrency') :: LowCardinality(String) as cachedInputTokensCurrency,
      getSubcolumn(data_json, 'cacheCreationInputTokensCostCurrency') :: LowCardinality(String) as cacheCreationInputTokensCurrency,
      getSubcolumn(data_json, 'cacheCreation1hInputTokensCostCurrency') :: LowCardinality(String) as cacheCreation1hInputTokensCurrency,
      getSubcolumn(data_json, 'surchargeCostCurrency') :: LowCardinality(String) as surchargeCostCurrency,
      getSubcolumn(data_json, 'gatewayCostCurrency') :: LowCardinality(String) as gatewayCostCurrency,
      if(isNotNull(getSubcolumn(data_json, 'addedCreditCard')), if(assumeNotNull(getSubcolumn(data_json, 'addedCreditCard')), 'card-present', 'no-card-present'), 'unknown') :: LowCardinality(String) as addedCreditCard,
      if(isNotNull(getSubcolumn(data_json, 'isFreeTier')), if(assumeNotNull(getSubcolumn(data_json, 'isFreeTier')), 'free-tier', 'paid-tier'), 'unknown') :: LowCardinality(String) as isFreeTier,
      if(isNotNull(getSubcolumn(data_json, 'isByok')), if(assumeNotNull(getSubcolumn(data_json, 'isByok')), 'byok', 'not-byok'), 'unknown') :: LowCardinality(String) as isByok,
      if(isNotNull(getSubcolumn(data_json, 'isPrivateModel')), if(assumeNotNull(getSubcolumn(data_json, 'isPrivateModel')), 'private-model', 'not-private-model'), 'unknown') :: LowCardinality(String) as isPrivateModel,
      if(isNotNull(getSubcolumn(data_json, 'isStreaming')), if(assumeNotNull(getSubcolumn(data_json, 'isStreaming')), 'streamed', 'generated'), 'unknown') :: LowCardinality(String) as isStreaming,
      if(isNotNull(getSubcolumn(data_json, 'isRequestZdr')), if(assumeNotNull(getSubcolumn(data_json, 'isRequestZdr')), 'zdr-requested', 'no-zdr-requested'), 'unknown') :: LowCardinality(String) as isRequestZdr,
      if(isNotNull(getSubcolumn(data_json, 'hipaaRequested')), if(assumeNotNull(getSubcolumn(data_json, 'hipaaRequested')), 'hipaa-requested', 'no-hipaa-requested'), 'unknown') :: LowCardinality(String) as hipaaRequested,
      if(isNotNull(getSubcolumn(data_json, 'quotaRequested')), if(assumeNotNull(getSubcolumn(data_json, 'quotaRequested')), 'quota-requested', 'no-quota-requested'), 'unknown') :: LowCardinality(String) as quotaRequested,
      if(isNotNull(getSubcolumn(data_json, 'evaluationFallbackConfigured')), if(assumeNotNull(getSubcolumn(data_json, 'evaluationFallbackConfigured')), 'fallback-configured', 'no-fallback-configured'), 'unknown') :: LowCardinality(String) as evaluationFallbackConfigured,
      if(isNotNull(getSubcolumn(data_json, 'evaluationFallbackTriggered')), if(assumeNotNull(getSubcolumn(data_json, 'evaluationFallbackTriggered')), 'fallback-triggered', 'fallback-not-triggered'), 'unknown') :: LowCardinality(String) as evaluationFallbackTriggered,
      getSubcolumn(data_json, 'evaluationFallbackStage') :: LowCardinality(String) as evaluationFallbackStage,
      getSubcolumn(data_json, 'quotaEntityId') as quotaEntityId,
      getSubcolumn(data_json, 'quotaEntityType') :: LowCardinality(String) as quotaEntityType,
      getSubcolumn(data_json, 'generationId') as generationId,
      getSubcolumn(data_json, 'gatewayRequestId') as gatewayRequestId,
      getSubcolumn(data_json, 'finishReason') as finishReason,
      getSubcolumn(data_json, 'userId') as userId,
      getSubcolumn(data_json, 'spendAttribution') :: LowCardinality(String) as spendAttribution,
      JSONExtract(getSubcolumn(data_json, 'tags'), 'Array(String)') as tags,
      getSubcolumn(data_json, 'userAgent') as userAgent,
      getSubcolumn(data_json, 'codingAgent') :: LowCardinality(String) as codingAgent,
      getSubcolumn(data_json, 'requestApiFormat') :: LowCardinality(String) as requestApiFormat,
      getSubcolumn(data_json, 'vmcModelId') as vmcModelId,
      getSubcolumn(data_json, 'vmcKind') :: LowCardinality(String) as vmcKind,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'vmcByokCredentialIds'))) as vmcByokCredentialIds,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'vmcProviderOrder'))) as vmcProviderOrder,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'vmcProviderOnly'))) as vmcProviderOnly,
      JSONExtract(getSubcolumn(data_json, 'vmcInferenceRegion'), 'Map(String, String)') as vmcInferenceRegion,
      getSubcolumn(data_json, 'routerSelector') :: LowCardinality(String) as routerSelector,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'routerCandidates'))) as routerCandidates,
      if(isNotNull(getSubcolumn(data_json, 'routerExcluded')), assumeNotNull(getSubcolumn(data_json, 'routerExcluded')), '[]') as routerExcluded,
      if(isNotNull(getSubcolumn(data_json, 'routerPruned')), assumeNotNull(getSubcolumn(data_json, 'routerPruned')), '[]') as routerPruned,
      if(isNotNull(getSubcolumn(data_json, 'routerAttempts')), assumeNotNull(getSubcolumn(data_json, 'routerAttempts')), '[]') as routerAttempts,
      if(isNotNull(getSubcolumn(data_json, 'routerPrunedProviders')), assumeNotNull(getSubcolumn(data_json, 'routerPrunedProviders')), '[]') as routerPrunedProviders,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'requestProviderOnly'))) as requestProviderOnly,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'requestProviderOrder'))) as requestProviderOrder,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'requiredCapabilities'))) as requiredCapabilities,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'appliedPremiums'))) as appliedPremiums,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'appliedRuleIds'))) as appliedRuleIds,
      getSubcolumn(data_json, 'sortOption') :: LowCardinality(String) as sortOption,
      getSubcolumn(data_json, 'byokCredentialId') as byokCredentialId,
      getSubcolumn(data_json, 'region') :: LowCardinality(String) as region,
      getSubcolumn(data_json, 'teamSlug') as teamSlug,
      getSubcolumn(data_json, 'teamName') as teamName,
      getSubcolumn(data_json, 'teamPlanType') :: LowCardinality(String) as teamPlanType,
      getSubcolumn(data_json, 'billingStatus') :: LowCardinality(String) as billingStatus,
      getSubcolumn(data_json, 'serviceTier') :: LowCardinality(String) as serviceTier,
      getSubcolumn(data_json, 'vercelId') as requestId,
      getSubcolumn(data_json, 'sessionId') as sessionId,
      getSubcolumn(data_json, 'ipAddress') as ipAddress,
      getSubcolumn(data_json, 'geoCountry') :: LowCardinality(String) as geoCountry,
      getSubcolumn(data_json, 'geoCountryRegion') :: LowCardinality(String) as geoCountryRegion,
      getSubcolumn(data_json, 'geoCity') as geoCity,
      getSubcolumn(data_json, 'contentCaptureStatus') as contentCaptureStatus,
      if(isNotNull(getSubcolumn(data_json, 'contentCaptureInputs')), assumeNotNull(getSubcolumn(data_json, 'contentCaptureInputs')), '[]') as contentCaptureInputs,
      if(isNotNull(getSubcolumn(data_json, 'contentCaptureOutputs')), assumeNotNull(getSubcolumn(data_json, 'contentCaptureOutputs')), '[]') as contentCaptureOutputs,
      getSubcolumn(data_json, 'transcriptStatus') as transcriptStatus,
      if(isNotNull(getSubcolumn(data_json, 'transcriptInputs')), assumeNotNull(getSubcolumn(data_json, 'transcriptInputs')), '[]') as transcriptInputs,
      if(isNotNull(getSubcolumn(data_json, 'transcriptOutputs')), assumeNotNull(getSubcolumn(data_json, 'transcriptOutputs')), '[]') as transcriptOutputs,
      getSubcolumn(data_json, 'inferenceEndpointSlug') :: LowCardinality(String) as inferenceEndpointSlug,
      getSubcolumn(data_json, 'inferenceScope') :: LowCardinality(String) as inferenceScope,
      getSubcolumn(data_json, 'inferenceGeoRegion') :: LowCardinality(String) as inferenceGeoRegion,
      getSubcolumn(data_json, 'inferenceProviderRegion') :: LowCardinality(String) as inferenceProviderRegion,
      getSubcolumn(data_json, 'requestedInferenceRegion') as requestedInferenceRegion,
      if(isNotNull(getSubcolumn(data_json, 'isNoFallbackInference')), if(assumeNotNull(getSubcolumn(data_json, 'isNoFallbackInference')), 'no-fallback-inference', 'not-no-fallback-inference'), 'unknown') :: LowCardinality(String) as isNoFallbackInference,
      getSubcolumn(data_json, 'noFallbackInferenceUsageKind') :: LowCardinality(String) as noFallbackInferenceUsageKind,
      -- Measures
      if(isNotNull(getSubcolumn(data_json, 'cost')), assumeNotNull(getSubcolumn(data_json, 'cost')), getSubcolumn(data_json, 'amount')) :: Decimal(38, 10) as cost,
      if(isNotNull(getSubcolumn(data_json, 'marketCost')), assumeNotNull(getSubcolumn(data_json, 'marketCost')), getSubcolumn(data_json, 'amount')) :: Decimal(38, 10) as marketCost,
      if(isNotNull(getSubcolumn(data_json, 'inputCostPerToken')) AND assumeNotNull(getSubcolumn(data_json, 'inputCostPerToken')) != '', assumeNotNull(getSubcolumn(data_json, 'inputCostPerToken')), '0') :: Decimal(38, 10) as inputCostPerToken,
      if(isNotNull(getSubcolumn(data_json, 'inputListCostPerToken')) AND assumeNotNull(getSubcolumn(data_json, 'inputListCostPerToken')) != '', assumeNotNull(getSubcolumn(data_json, 'inputListCostPerToken')), '0') :: Decimal(38, 10) as inputListCostPerToken,
      getSubcolumn(data_json, 'inputTokens') :: Int64 as inputTokens,
      if(isNotNull(getSubcolumn(data_json, 'outputCostPerToken')) AND assumeNotNull(getSubcolumn(data_json, 'outputCostPerToken')) != '', assumeNotNull(getSubcolumn(data_json, 'outputCostPerToken')), '0') :: Decimal(38, 10) as outputCostPerToken,
      if(isNotNull(getSubcolumn(data_json, 'outputListCostPerToken')) AND assumeNotNull(getSubcolumn(data_json, 'outputListCostPerToken')) != '', assumeNotNull(getSubcolumn(data_json, 'outputListCostPerToken')), '0') :: Decimal(38, 10) as outputListCostPerToken,
      getSubcolumn(data_json, 'outputTokens') :: Int64 as outputTokens,
      getSubcolumn(data_json, 'cachedInputTokens') :: Int64 as cachedInputTokens,
      if(isNotNull(getSubcolumn(data_json, 'cachedInputListTokensCost')) AND assumeNotNull(getSubcolumn(data_json, 'cachedInputListTokensCost')) != '', assumeNotNull(getSubcolumn(data_json, 'cachedInputListTokensCost')), '0') :: Decimal(38, 10) as cachedInputListTokensCost,
      getSubcolumn(data_json, 'cacheCreationInputTokens') :: Int64 as cacheCreationInputTokens,
      if(isNotNull(getSubcolumn(data_json, 'cacheCreationInputListTokensCost')) AND assumeNotNull(getSubcolumn(data_json, 'cacheCreationInputListTokensCost')) != '', assumeNotNull(getSubcolumn(data_json, 'cacheCreationInputListTokensCost')), '0') :: Decimal(38, 10) as cacheCreationInputListTokensCost,
      if(isNotNull(getSubcolumn(data_json, 'cacheCreation1hInputTokens')), assumeNotNull(getSubcolumn(data_json, 'cacheCreation1hInputTokens')), 0) :: Int64 as cacheCreation1hInputTokens,
      if(isNotNull(getSubcolumn(data_json, 'cacheCreation1hInputTokensCost')) AND assumeNotNull(getSubcolumn(data_json, 'cacheCreation1hInputTokensCost')) != '', assumeNotNull(getSubcolumn(data_json, 'cacheCreation1hInputTokensCost')), '0') :: Decimal(38, 10) as cacheCreation1hInputTokensCost,
      getSubcolumn(data_json, 'reasoningTokens') :: Int64 as reasoningTokens,
      if(isNotNull(getSubcolumn(data_json, 'imageInputTokens')), assumeNotNull(getSubcolumn(data_json, 'imageInputTokens')), 0) :: Int64 as imageInputTokens,
      if(isNotNull(getSubcolumn(data_json, 'audioInputTokens')), assumeNotNull(getSubcolumn(data_json, 'audioInputTokens')), 0) :: Int64 as audioInputTokens,
      if(isNotNull(getSubcolumn(data_json, 'videoInputTokens')), assumeNotNull(getSubcolumn(data_json, 'videoInputTokens')), 0) :: Int64 as videoInputTokens,
      if(isNotNull(getSubcolumn(data_json, 'audioOutputTokens')), assumeNotNull(getSubcolumn(data_json, 'audioOutputTokens')), 0) :: Int64 as audioOutputTokens,
      if(isNotNull(getSubcolumn(data_json, 'audioOutputTokensCost')) AND assumeNotNull(getSubcolumn(data_json, 'audioOutputTokensCost')) != '', assumeNotNull(getSubcolumn(data_json, 'audioOutputTokensCost')), '0') :: Decimal(38, 10) as audioOutputTokensCost,
      getSubcolumn(data_json, 'audioOutputTokensCostCurrency') :: LowCardinality(String) as audioOutputTokensCostCurrency,
      if(isNotNull(getSubcolumn(data_json, 'webSearchCallCount')), assumeNotNull(getSubcolumn(data_json, 'webSearchCallCount')), -1) :: Int64 as webSearchCallCount,
      if(isNotNull(getSubcolumn(data_json, 'googleMapsSearchCallCount')), assumeNotNull(getSubcolumn(data_json, 'googleMapsSearchCallCount')), -1) :: Int64 as googleMapsSearchCallCount,
      if(isNotNull(getSubcolumn(data_json, 'gatewayToolCallCount')), assumeNotNull(getSubcolumn(data_json, 'gatewayToolCallCount')), -1) :: Int64 as gatewayToolCallCount,
      if(isNotNull(getSubcolumn(data_json, 'gatewayToolCallCost')), assumeNotNull(getSubcolumn(data_json, 'gatewayToolCallCost')), '0') :: Decimal(38, 10) as gatewayToolCallCost,
      fromUnixTimestamp64Milli(getSubcolumn(data_json, 'gatewayTimestamp')) as gatewayTimestamp,
      getSubcolumn(data_json, 'requestDurationMs') :: Int64 as requestDurationMs,
      if(isNotNull(getSubcolumn(data_json, 'gatewayOverheadMs')), assumeNotNull(getSubcolumn(data_json, 'gatewayOverheadMs')), -1) :: Int64 as gatewayOverheadMs,
      getSubcolumn(data_json, 'timeToFirstTokenMs') :: Int64 as timeToFirstTokenMs,
      if(isNotNull(getSubcolumn(data_json, 'timeToFirstReasoningTokenMs')), assumeNotNull(getSubcolumn(data_json, 'timeToFirstReasoningTokenMs')), -1) :: Int64 as timeToFirstReasoningTokenMs,
      if(isNotNull(getSubcolumn(data_json, 'timeToFirstTextTokenMs')), assumeNotNull(getSubcolumn(data_json, 'timeToFirstTextTokenMs')), -1) :: Int64 as timeToFirstTextTokenMs,
      if(isNotNull(getSubcolumn(data_json, 'timeToFirstToolCallTokenMs')), assumeNotNull(getSubcolumn(data_json, 'timeToFirstToolCallTokenMs')), -1) :: Int64 as timeToFirstToolCallTokenMs,
      getSubcolumn(data_json, 'tokenThroughput') :: Float64 as tokenThroughput,
      getSubcolumn(data_json, 'responseStatusCode') :: Int16 as responseStatusCode,
      if(isNotNull(getSubcolumn(data_json, 'internalResponseStatusCode')), assumeNotNull(getSubcolumn(data_json, 'internalResponseStatusCode')), -1) :: Int16 as internalResponseStatusCode,
      if(isNotNull(getSubcolumn(data_json, 'rerankingQueryCount')), assumeNotNull(getSubcolumn(data_json, 'rerankingQueryCount')), -1) :: Int64 as rerankingQueryCount,
      if(isNotNull(getSubcolumn(data_json, 'imageCount')), assumeNotNull(getSubcolumn(data_json, 'imageCount')), 0) :: Int64 as imageCount,
      if(isNotNull(getSubcolumn(data_json, 'videoCount')), assumeNotNull(getSubcolumn(data_json, 'videoCount')), 0) :: Int64 as videoCount,
      if(isNotNull(getSubcolumn(data_json, 'videoDurationSeconds')), assumeNotNull(getSubcolumn(data_json, 'videoDurationSeconds')), 0) :: Float64 as videoDurationSeconds,
      (if(isNotNull(getSubcolumn(data_json, 'transcriptionInputDurationSeconds')), assumeNotNull(getSubcolumn(data_json, 'transcriptionInputDurationSeconds')), 0) + if(isNotNull(getSubcolumn(data_json, 'realtimeSessionDurationSeconds')), assumeNotNull(getSubcolumn(data_json, 'realtimeSessionDurationSeconds')), 0)) :: Float64 as audioDurationSeconds,
      getSubcolumn(data_json, 'videoResolution') :: LowCardinality(String) as videoResolution,
      getSubcolumn(data_json, 'videoAspectRatio') :: LowCardinality(String) as videoAspectRatio,
      if(isNotNull(getSubcolumn(data_json, 'videoFps')), assumeNotNull(getSubcolumn(data_json, 'videoFps')), 0) :: Int64 as videoFps,
      if(isNotNull(getSubcolumn(data_json, 'realtimeSessionDurationSeconds')), assumeNotNull(getSubcolumn(data_json, 'realtimeSessionDurationSeconds')), 0) :: Float64 as realtimeSessionDurationSeconds,
      if(isNotNull(getSubcolumn(data_json, 'realtimeClientMessageCount')), assumeNotNull(getSubcolumn(data_json, 'realtimeClientMessageCount')), 0) :: Int64 as realtimeClientMessageCount,
      if(isNotNull(getSubcolumn(data_json, 'zdrCost')), assumeNotNull(getSubcolumn(data_json, 'zdrCost')), '0') :: Decimal(38, 10) as zdrCost,
      if(isNotNull(getSubcolumn(data_json, 'regionPinningCost')), assumeNotNull(getSubcolumn(data_json, 'regionPinningCost')), '0') :: Decimal(38, 10) as regionPinningCost,
      toDecimal128OrZero(ifNull(getSubcolumn(data_json, 'regionalHostingCost'), '0'), 10) as regionalHostingCost,
      toDecimal128OrZero(ifNull(getSubcolumn(data_json, 'noFallbackInferenceCost'), '0'), 10) as noFallbackInferenceCost,
      if(isNotNull(getSubcolumn(data_json, 'reportingWriteCost')), assumeNotNull(getSubcolumn(data_json, 'reportingWriteCost')), '0') :: Decimal(38, 10) as reportingWriteCost,
      if(isNotNull(getSubcolumn(data_json, 'providerAllowlistCost')), assumeNotNull(getSubcolumn(data_json, 'providerAllowlistCost')), '0') :: Decimal(38, 10) as providerAllowlistCost,
      if(isNotNull(getSubcolumn(data_json, 'modelAllowlistCost')), assumeNotNull(getSubcolumn(data_json, 'modelAllowlistCost')), '0') :: Decimal(38, 10) as modelAllowlistCost,
      if(isNotNull(getSubcolumn(data_json, 'quotaWriteCost')), assumeNotNull(getSubcolumn(data_json, 'quotaWriteCost')), '0') :: Decimal(38, 10) as quotaWriteCost,
      if(isNotNull(getSubcolumn(data_json, 'surchargeCost')), assumeNotNull(getSubcolumn(data_json, 'surchargeCost')), '0') :: Decimal(38, 10) as surchargeCost,
      if(isNotNull(getSubcolumn(data_json, 'gatewayCost')), assumeNotNull(getSubcolumn(data_json, 'gatewayCost')), '0') :: Decimal(38, 10) as gatewayCost,
      if(isNotNull(getSubcolumn(data_json, 'piiRedactionApplied')), if(assumeNotNull(getSubcolumn(data_json, 'piiRedactionApplied')), 'applied', 'not-applied'), 'unknown') :: LowCardinality(String) as piiRedactionApplied,
      if(isNotNull(getSubcolumn(data_json, 'piiRedactedEntityCount')), assumeNotNull(getSubcolumn(data_json, 'piiRedactedEntityCount')), -1) :: Int64 as piiRedactedEntityCount,
      if(isNotNull(getSubcolumn(data_json, 'moderationApplied')), if(assumeNotNull(getSubcolumn(data_json, 'moderationApplied')), 'applied', 'not-applied'), 'unknown') :: LowCardinality(String) as moderationApplied,
      getSubcolumn(data_json, 'moderationPolicy') as moderationPolicy,
      getSubcolumn(data_json, 'moderationResult') :: LowCardinality(String) as moderationResult,
      if(isNotNull(getSubcolumn(data_json, 'piiRedactionLatencyMs')), assumeNotNull(getSubcolumn(data_json, 'piiRedactionLatencyMs')), -1) :: Int64 as piiRedactionLatencyMs,
      if(isNotNull(getSubcolumn(data_json, 'moderationLatencyMs')), assumeNotNull(getSubcolumn(data_json, 'moderationLatencyMs')), -1) :: Int64 as moderationLatencyMs,
      arrayMap(x -> trim(BOTH '"' FROM x), JSONExtractArrayRaw(getSubcolumn(data_json, 'quotaEntitiesMetered'))) as quotaEntitiesMetered,
      getSubcolumn(data_json, 'clientSessionId') as clientSessionId,
      getSubcolumn(data_json, 'clientSessionIdSource') :: LowCardinality(String) as clientSessionIdSource,
      getSubcolumn(data_json, 'affinityOutcome') :: LowCardinality(String) as affinityOutcome,
      getSubcolumn(data_json, 'affinityPinnedProvider') :: LowCardinality(String) as affinityPinnedProvider,
      getSubcolumn(data_json, 'affinityDisplacedProvider') :: LowCardinality(String) as affinityDisplacedProvider
  FROM Vercel_Shared.hfi_usage_facts_ai_gateway
  WHERE name = 'AI_GATEWAY_REQUEST'`,tinybirdDatasource:"ai_gateway_request_raw_v2",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"projectId, keyId, toStartOfHour(timestamp), environment",tinybirdEndpoint:"ep_ai_gateway_request_raw_v2",tinybirdReadTokens:an,sharedWith:["Vercel_AI","Vercel_Datadog","Vercel_S3_Export"],event:"aiGatewayRequest",determineScopeBy:"projectOrKey",eventUsageQuery:(a,b)=>`
      SELECT
        ownerId,
        projectId,
        toStartOfInterval(timestamp, ${b}) as timestamp,
        '${a.event}' as eventType,
        count() as count
      FROM ${a.tinybirdDatasource}
      ANY LEFT JOIN (SELECT * FROM Vercel_Shared.projects_by_project_id__v1 FINAL) USING projectId
      WHERE {% if defined(time_bucket) %}
        timestamp = toStartOfFifteenMinutes(parseDateTimeBestEffort({{ String(time_bucket) }}))
      {% else %}
        timestamp = toStartOfFifteenMinutes(now() - ${b})
      {% end %}
      GROUP BY ALL
    `,dimensions:[{name:"projectId",storageType:"String"},{queryable:!1,column:"ownerId",storageType:"String"},{queryable:!1,column:"referrerUrl",storageType:"String"},{name:"appName",storageType:"String"},{name:"keyId",storageType:"String"},{name:"authMethod",storageType:"LowCardinality(String)"},{name:"keyName",joinOnColumn:"keyId",table:a=>(0,o.C)(a)},{name:"environment",storageType:"LowCardinality(String)"},{name:"deploymentId",storageType:"String"},{name:"aiGatewayModelId",column:"gatewayModelId",storageType:"LowCardinality(String)"},{name:"aiModel",column:"model",storageType:"LowCardinality(String)"},{name:"aiModelType",column:"modelType",storageType:"LowCardinality(String)"},{name:"servedSpeed",column:"servedSpeed",storageType:"LowCardinality(String)"},{name:"aiProvider",derivationSql:"if(provider = 'vertexAnthropic', 'vertex', provider)",column:"provider",storageType:"LowCardinality(String)"},{name:"costCurrency",column:"currency",storageType:"LowCardinality(String)"},{name:"marketCostCurrency",column:"marketCostCurrency",storageType:"LowCardinality(String)"},{name:"cachedInputTokensCurrency",column:"cachedInputTokensCurrency",storageType:"LowCardinality(String)"},{name:"cacheCreationInputTokensCurrency",column:"cacheCreationInputTokensCurrency",storageType:"LowCardinality(String)"},{queryable:!1,column:"cacheCreation1hInputTokensCurrency",storageType:"LowCardinality(String)"},{queryable:!1,column:"surchargeCostCurrency",storageType:"LowCardinality(String)"},{queryable:!1,column:"gatewayCostCurrency",storageType:"LowCardinality(String)"},{name:"httpStatus",column:"responseStatusCode",storageType:"Int16"},{queryable:!1,column:"internalResponseStatusCode",storageType:"Int16"},{queryable:!1,column:"inputCostPerToken",storageType:"Decimal(38, 10)"},{queryable:!1,column:"inputListCostPerToken",storageType:"Decimal(38, 10)"},{queryable:!1,column:"inputCostPerTokenCurrency",storageType:"LowCardinality(String)"},{queryable:!1,column:"outputCostPerToken",storageType:"Decimal(38, 10)"},{queryable:!1,column:"outputListCostPerToken",storageType:"Decimal(38, 10)"},{queryable:!1,column:"audioOutputTokensCost",storageType:"Decimal(38, 10)"},{queryable:!1,column:"audioOutputTokensCostCurrency",storageType:"LowCardinality(String)"},{queryable:!1,column:"outputCostPerTokenCurrency",storageType:"LowCardinality(String)"},{queryable:!1,column:"gatewayTimestamp",storageType:"DateTime64(3, 'UTC')"},{queryable:!1,column:"addedCreditCard",storageType:"LowCardinality(String)"},{queryable:!1,column:"isFreeTier",storageType:"LowCardinality(String)"},{name:"isByok",column:"isByok",storageType:"LowCardinality(String)"},{name:"spendAttribution",column:"spendAttribution",storageType:"LowCardinality(String)"},{name:"credentialOwnerId",derivationSql:"replaceOne(arrayFirst(x -> startsWith(x, 'usr_'), quotaEntitiesMetered), 'usr_', '')"},{name:"isPrivateModel",column:"isPrivateModel",storageType:"LowCardinality(String)"},{name:"isStreaming",column:"isStreaming",storageType:"LowCardinality(String)"},{name:"isRequestZdr",column:"isRequestZdr",storageType:"LowCardinality(String)"},{name:"hipaaRequested",column:"hipaaRequested",storageType:"LowCardinality(String)"},{name:"quotaRequested",column:"quotaRequested",storageType:"LowCardinality(String)"},{name:"evaluationFallbackConfigured",column:"evaluationFallbackConfigured",storageType:"LowCardinality(String)"},{name:"evaluationFallbackTriggered",column:"evaluationFallbackTriggered",storageType:"LowCardinality(String)"},{name:"evaluationFallbackStage",column:"evaluationFallbackStage",storageType:"LowCardinality(String)"},{name:"quotaEntityId",column:"quotaEntityId",storageType:"String"},{name:"quotaEntityType",column:"quotaEntityType",storageType:"LowCardinality(String)"},{name:"generationId",column:"generationId",storageType:"String"},{name:"gatewayRequestId",column:"gatewayRequestId",storageType:"String"},{name:"sessionId",column:"sessionId",storageType:"String"},{name:"clientSessionId",column:"clientSessionId",storageType:"String"},{name:"clientSessionIdSource",column:"clientSessionIdSource",storageType:"LowCardinality(String)"},{name:"affinityOutcome",column:"affinityOutcome",storageType:"LowCardinality(String)"},{name:"affinityPinnedProvider",column:"affinityPinnedProvider",storageType:"LowCardinality(String)"},{name:"affinityDisplacedProvider",column:"affinityDisplacedProvider",storageType:"LowCardinality(String)"},{queryable:!1,column:"finishReason",storageType:"LowCardinality(String)"},{queryable:!1,column:"userId",storageType:"String"},{queryable:!1,column:"tags",storageType:"Array(String)"},{queryable:!1,column:"userAgent",storageType:"String"},{name:"codingAgent",derivationSql:"coalesce(nullIf(codingAgent, ''), "+o.r+")",column:"codingAgent",storageType:"LowCardinality(String)"},{queryable:!1,column:"requestApiFormat",storageType:"LowCardinality(String)"},{name:"virtualModelSlug",column:"vmcModelId",storageType:"String"},{name:"virtualModelKind",column:"vmcKind",storageType:"LowCardinality(String)"},{queryable:!1,column:"vmcByokCredentialIds",storageType:"Array(String)"},{queryable:!1,column:"vmcProviderOrder",storageType:"Array(String)"},{queryable:!1,column:"vmcProviderOnly",storageType:"Array(String)"},{queryable:!1,column:"vmcInferenceRegion",storageType:"Map(String, String)"},{name:"routerSelector",storageType:"LowCardinality(String)"},{queryable:!1,column:"routerCandidates",storageType:"Array(String)"},{name:"routerExcluded",storageType:"String",defaultValue:"[]"},{name:"routerPruned",storageType:"String",defaultValue:"[]"},{name:"routerAttempts",storageType:"String",defaultValue:"[]"},{name:"routerPrunedProviders",storageType:"String",defaultValue:"[]"},{queryable:!1,column:"requestProviderOnly",storageType:"Array(String)"},{queryable:!1,column:"requestProviderOrder",storageType:"Array(String)"},{queryable:!1,column:"requiredCapabilities",storageType:"Array(String)"},{queryable:!1,column:"appliedPremiums",storageType:"Array(String)"},{queryable:!1,column:"appliedRuleIds",storageType:"Array(String)"},{queryable:!1,column:"sortOption",storageType:"LowCardinality(String)"},{queryable:!1,column:"byokCredentialId",storageType:"String"},{queryable:!1,column:"region",storageType:"LowCardinality(String)"},{name:"videoResolution",column:"videoResolution",storageType:"LowCardinality(String)"},{name:"videoAspectRatio",column:"videoAspectRatio",storageType:"LowCardinality(String)"},{queryable:!1,column:"teamSlug",storageType:"String"},{queryable:!1,column:"teamName",storageType:"String"},{queryable:!1,column:"teamPlanType",storageType:"LowCardinality(String)"},{queryable:!1,column:"billingStatus",storageType:"LowCardinality(String)"},{queryable:!1,column:"serviceTier",storageType:"LowCardinality(String)"},{name:"requestId",column:"requestId",storageType:"String"},{queryable:!1,column:"ipAddress",storageType:"String"},{queryable:!1,column:"geoCountry",storageType:"LowCardinality(String)"},{queryable:!1,column:"geoCountryRegion",storageType:"LowCardinality(String)"},{queryable:!1,column:"geoCity",storageType:"String"},{name:"contentCaptureStatus",storageType:"String"},{name:"contentCaptureInputs",storageType:"String"},{name:"contentCaptureOutputs",storageType:"String"},{name:"transcriptStatus",storageType:"String"},{name:"transcriptInputs",storageType:"String"},{name:"transcriptOutputs",storageType:"String"},{name:"piiRedactionApplied",column:"piiRedactionApplied",storageType:"LowCardinality(String)"},{name:"moderationApplied",column:"moderationApplied",storageType:"LowCardinality(String)"},{queryable:!1,column:"moderationPolicy",storageType:"String"},{queryable:!1,column:"moderationResult",storageType:"LowCardinality(String)"},{name:"inferenceEndpointSlug",storageType:"LowCardinality(String)"},{name:"inferenceScope",storageType:"LowCardinality(String)"},{name:"inferenceGeoRegion",storageType:"LowCardinality(String)"},{name:"inferenceProviderRegion",storageType:"LowCardinality(String)"},{name:"requestedInferenceRegion",storageType:"String"},{queryable:!1,column:"isNoFallbackInference",storageType:"LowCardinality(String)",defaultValue:"unknown"},{queryable:!1,column:"noFallbackInferenceUsageKind",storageType:"LowCardinality(String)"}],measures:[{name:"cost",storageType:"Decimal(38, 10)"},{name:"marketCost",storageType:"Decimal(38, 10)"},{name:"inputTokens",storageType:"Int64"},{name:"outputTokens",storageType:"Int64"},{name:"cachedInputTokens",storageType:"Int64"},{queryable:!1,column:"cachedInputListTokensCost",storageType:"Decimal(38, 10)"},{name:"cacheCreationInputTokens",storageType:"Int64"},{queryable:!1,column:"cacheCreationInputListTokensCost",storageType:"Decimal(38, 10)"},{name:"cacheCreation1hInputTokens",storageType:"Int64"},{queryable:!1,column:"cacheCreation1hInputTokensCost",storageType:"Decimal(38, 10)"},{name:"reasoningTokens",storageType:"Int64"},{name:"imageInputTokens",storageType:"Int64"},{name:"audioInputTokens",storageType:"Int64"},{name:"videoInputTokens",storageType:"Int64"},{name:"audioOutputTokens",storageType:"Int64"},{name:"webSearchCallCount",storageType:"Int64"},{name:"googleMapsSearchCallCount",storageType:"Int64"},{name:"gatewayToolCallCount",storageType:"Int64"},{name:"gatewayToolCallCost",storageType:"Decimal(38, 10)"},{name:"aiRequestDurationMs",column:"requestDurationMs",storageType:"Int64"},{queryable:!1,column:"gatewayOverheadMs",storageType:"Int64"},{name:"timeToFirstTokenMs",storageType:"Int64"},{queryable:!1,column:"timeToFirstReasoningTokenMs",storageType:"Int64"},{queryable:!1,column:"timeToFirstTextTokenMs",storageType:"Int64"},{queryable:!1,column:"timeToFirstToolCallTokenMs",storageType:"Int64"},{name:"tokensPerSecond",column:"tokenThroughput",storageType:"Float64"},{name:"rerankingQueryCount",storageType:"Int64"},{name:"imageCount",storageType:"Int64"},{name:"videoCount",storageType:"Int64"},{name:"videoDurationSeconds",column:"videoDurationSeconds",storageType:"Float64"},{name:"audioDurationSeconds",column:"audioDurationSeconds",storageType:"Float64"},{name:"videoFps",storageType:"Int64"},{name:"realtimeSessionDurationSeconds",storageType:"Float64"},{name:"realtimeClientMessageCount",storageType:"Int64"},{name:"zdrCost",storageType:"Decimal(38, 10)"},{name:"regionPinningCost",storageType:"Decimal(38, 10)"},{queryable:!1,column:"regionalHostingCost",storageType:"Decimal(38, 10)"},{queryable:!1,column:"noFallbackInferenceCost",storageType:"Decimal(38, 10)"},{name:"reportingWriteCost",storageType:"Decimal(38, 10)"},{name:"providerAllowlistCost",storageType:"Decimal(38, 10)"},{name:"modelAllowlistCost",storageType:"Decimal(38, 10)"},{name:"quotaWriteCost",storageType:"Decimal(38, 10)"},{name:"surchargeCost",storageType:"Decimal(38, 10)"},{name:"gatewayCost",storageType:"Decimal(38, 10)"},{queryable:!1,column:"piiRedactedEntityCount",storageType:"Int64",defaultValue:-1},{queryable:!1,column:"piiRedactionLatencyMs",storageType:"Int64",defaultValue:-1},{queryable:!1,column:"moderationLatencyMs",storageType:"Int64",defaultValue:-1},{queryable:!1,column:"quotaEntitiesMetered",storageType:"Array(String)"}],retention:"forever"});bC.canServe=a=>{let b=bD.dimensions.filter(ar).map(a=>a.name);b.push("projectName");let c=bD.measures.filter(at).map(a=>a.name).concat("count");return("owner"!==bD.determineScopeBy||"owner"===a.scope.type)&&(0,i.T)({spec:{allowedDimensions:b,allowedMeasures:c,allowedEvents:[bD.event],oldestStartTime:"forever"===bD.retention?void 0:bD.retention,oldestStartDate:bD.dataStart},query:a})};var bD=bC,bE=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_ai_gateway_spend_report_v1",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          ownerId String,
          groupBy String,
          datePart String,
          hasUserIdFilter Nullable(Bool),
          hasModelFilter Nullable(Bool),
          hasProviderFilter Nullable(Bool),
          hasCredentialTypeFilter Nullable(Bool),
          hasTagsFilter Nullable(Bool),
          responseStatusCode Int64,
          resultCount Int64,
          requestDurationMs Int64
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,

      -- Dimensions
      getSubcolumn(data_json, 'groupBy') :: LowCardinality(String) as groupBy,
      getSubcolumn(data_json, 'datePart') :: LowCardinality(String) as datePart,
      if(isNotNull(getSubcolumn(data_json, 'hasUserIdFilter')), assumeNotNull(getSubcolumn(data_json, 'hasUserIdFilter')), 0) :: UInt8 as hasUserIdFilter,
      if(isNotNull(getSubcolumn(data_json, 'hasModelFilter')), assumeNotNull(getSubcolumn(data_json, 'hasModelFilter')), 0) :: UInt8 as hasModelFilter,
      if(isNotNull(getSubcolumn(data_json, 'hasProviderFilter')), assumeNotNull(getSubcolumn(data_json, 'hasProviderFilter')), 0) :: UInt8 as hasProviderFilter,
      if(isNotNull(getSubcolumn(data_json, 'hasCredentialTypeFilter')), assumeNotNull(getSubcolumn(data_json, 'hasCredentialTypeFilter')), 0) :: UInt8 as hasCredentialTypeFilter,
      if(isNotNull(getSubcolumn(data_json, 'hasTagsFilter')), assumeNotNull(getSubcolumn(data_json, 'hasTagsFilter')), 0) :: UInt8 as hasTagsFilter,
      getSubcolumn(data_json, 'responseStatusCode') :: Int16 as responseStatusCode,

      -- Measures
      getSubcolumn(data_json, 'resultCount') :: Int64 as resultCount,
      getSubcolumn(data_json, 'requestDurationMs') :: Int64 as requestDurationMs
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'AI_GATEWAY_SPEND_REPORT'`,tinybirdDatasource:"ai_gateway_spend_report_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"ownerId, toStartOfHour(timestamp)",tinybirdEndpoint:"ep_ai_gateway_spend_report_raw_v1",tinybirdReadTokens:an,event:"aiGatewaySpendReport",determineScopeBy:"owner",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"spendReportGroupBy",column:"groupBy",storageType:"LowCardinality(String)"},{name:"spendReportDatePart",column:"datePart",storageType:"LowCardinality(String)"},{queryable:!1,column:"hasUserIdFilter",storageType:"UInt8"},{queryable:!1,column:"hasModelFilter",storageType:"UInt8"},{queryable:!1,column:"hasProviderFilter",storageType:"UInt8"},{queryable:!1,column:"hasCredentialTypeFilter",storageType:"UInt8"},{queryable:!1,column:"hasTagsFilter",storageType:"UInt8"},{queryable:!1,column:"responseStatusCode",storageType:"Int16"}],measures:[{name:"spendReportResultCount",column:"resultCount",storageType:"Int64"},{name:"spendReportDurationMs",column:"requestDurationMs",storageType:"Int64"}],retention:"forever",sharedWith:["Vercel_AI"]}),bF=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_ai_gateway_provider_attempt_v1",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          ownerId String,
          projectId String,
          generationId String,
          gatewayRequestId String,
          providerAttemptId String,
          modelAttemptIndex Int64,
          gatewayModelId String,
          canonicalSlug String,
          modelAttemptSuccess Nullable(Bool),
          totalModelAttempts Int64,
          isLastModelAttempt Nullable(Bool),
          attemptNumber Int64,
          totalProviderAttemptsInModelAttempt Int64,
          totalProviderAttemptsInRequest Int64,
          provider String,
          internalModelId String,
          providerApiModelId String,
          credentialType String,
          byokCredentialId String,
          vmcKind String,
          vmcModelId String,
          success Nullable(Bool),
          error String,
          statusCode Int64,
          internalResponseStatusCode Nullable(Int64),
          internalError String,
          providerRequestId String,
          providerResponseId String,
          isFinalAttempt Nullable(Bool),
          region String,
          providerTimeout Nullable(Bool),
          ipAddress String,
          safetyIdentifier String,
          devSafetyIdentifier String,
          responseTimeMs Float64,
          timeToFirstToolCallTokenMs Nullable(Float64),
          configuredTimeoutMs Int64
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,
      getSubcolumn(data_json, 'projectId') as projectId,

      -- Dimensions
      getSubcolumn(data_json, 'generationId') as generationId,
      getSubcolumn(data_json, 'gatewayRequestId') as gatewayRequestId,
      getSubcolumn(data_json, 'providerAttemptId') as providerAttemptId,
      getSubcolumn(data_json, 'modelAttemptIndex') :: Int64 as modelAttemptIndex,
      getSubcolumn(data_json, 'gatewayModelId') :: LowCardinality(String) as gatewayModelId,
      getSubcolumn(data_json, 'canonicalSlug') :: LowCardinality(String) as canonicalSlug,
      if(isNotNull(getSubcolumn(data_json, 'modelAttemptSuccess')), assumeNotNull(getSubcolumn(data_json, 'modelAttemptSuccess')), 0) :: UInt8 as modelAttemptSuccess,
      getSubcolumn(data_json, 'totalModelAttempts') :: Int64 as totalModelAttempts,
      if(isNotNull(getSubcolumn(data_json, 'isLastModelAttempt')), assumeNotNull(getSubcolumn(data_json, 'isLastModelAttempt')), 0) :: UInt8 as isLastModelAttempt,
      getSubcolumn(data_json, 'attemptNumber') :: Int64 as attemptNumber,
      getSubcolumn(data_json, 'totalProviderAttemptsInModelAttempt') :: Int64 as totalProviderAttemptsInModelAttempt,
      getSubcolumn(data_json, 'totalProviderAttemptsInRequest') :: Int64 as totalProviderAttemptsInRequest,
      getSubcolumn(data_json, 'provider') :: LowCardinality(String) as provider,
      getSubcolumn(data_json, 'internalModelId') :: LowCardinality(String) as internalModelId,
      getSubcolumn(data_json, 'providerApiModelId') :: LowCardinality(String) as providerApiModelId,
      getSubcolumn(data_json, 'credentialType') :: LowCardinality(String) as credentialType,
      getSubcolumn(data_json, 'byokCredentialId') as byokCredentialId,
      getSubcolumn(data_json, 'vmcKind') :: LowCardinality(String) as vmcKind,
      getSubcolumn(data_json, 'vmcModelId') as vmcModelId,
      if(isNotNull(getSubcolumn(data_json, 'success')), assumeNotNull(getSubcolumn(data_json, 'success')), 0) :: UInt8 as success,
      getSubcolumn(data_json, 'error') as error,
      getSubcolumn(data_json, 'statusCode') :: Int16 as statusCode,
      if(isNotNull(getSubcolumn(data_json, 'internalResponseStatusCode')), assumeNotNull(getSubcolumn(data_json, 'internalResponseStatusCode')), -1) :: Int16 as internalResponseStatusCode,
      getSubcolumn(data_json, 'internalError') as internalError,
      getSubcolumn(data_json, 'providerRequestId') as providerRequestId,
      getSubcolumn(data_json, 'providerResponseId') as providerResponseId,
      if(isNotNull(getSubcolumn(data_json, 'isFinalAttempt')), assumeNotNull(getSubcolumn(data_json, 'isFinalAttempt')), 0) :: UInt8 as isFinalAttempt,
      getSubcolumn(data_json, 'region') :: LowCardinality(String) as region,
      if(isNotNull(getSubcolumn(data_json, 'providerTimeout')), if(assumeNotNull(getSubcolumn(data_json, 'providerTimeout')), 'timeout', 'no-timeout'), 'unknown') :: LowCardinality(String) as providerTimeout,
      getSubcolumn(data_json, 'ipAddress') as ipAddress,
      getSubcolumn(data_json, 'safetyIdentifier') as safetyIdentifier,
      getSubcolumn(data_json, 'devSafetyIdentifier') as devSafetyIdentifier,

      -- Measures
      getSubcolumn(data_json, 'responseTimeMs') :: Float64 as responseTimeMs,
      if(isNotNull(getSubcolumn(data_json, 'timeToFirstToolCallTokenMs')), assumeNotNull(getSubcolumn(data_json, 'timeToFirstToolCallTokenMs')), -1) :: Float64 as timeToFirstToolCallTokenMs,
      getSubcolumn(data_json, 'configuredTimeoutMs') :: Int64 as configuredTimeoutMs
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'AI_GATEWAY_PROVIDER_ATTEMPT'`,tinybirdDatasource:"ai_gateway_provider_attempt_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"ownerId, toStartOfHour(timestamp)",tinybirdEndpoint:"ep_ai_gateway_provider_attempt_raw_v1",tinybirdReadTokens:an,event:"aiGatewayProviderAttempt",determineScopeBy:"owner",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",column:"projectId",storageType:"String"},{name:"generationId",column:"generationId",storageType:"String"},{queryable:!1,column:"gatewayRequestId",storageType:"String"},{queryable:!1,column:"providerAttemptId",storageType:"String"},{name:"providerAttemptModelIndex",column:"modelAttemptIndex",storageType:"Int64"},{name:"aiGatewayModelId",column:"gatewayModelId",storageType:"LowCardinality(String)"},{name:"providerAttemptCanonicalSlug",column:"canonicalSlug",storageType:"LowCardinality(String)"},{queryable:!1,column:"modelAttemptSuccess",storageType:"UInt8"},{queryable:!1,column:"totalModelAttempts",storageType:"Int64"},{queryable:!1,column:"isLastModelAttempt",storageType:"UInt8"},{name:"providerAttemptNumber",column:"attemptNumber",storageType:"Int64"},{queryable:!1,column:"totalProviderAttemptsInModelAttempt",storageType:"Int64"},{name:"providerAttemptTotalInRequest",column:"totalProviderAttemptsInRequest",storageType:"Int64"},{name:"aiProvider",column:"provider",storageType:"LowCardinality(String)"},{queryable:!1,column:"internalModelId",storageType:"LowCardinality(String)"},{queryable:!1,column:"providerApiModelId",storageType:"LowCardinality(String)"},{name:"providerAttemptCredentialType",column:"credentialType",storageType:"LowCardinality(String)"},{queryable:!1,column:"byokCredentialId",storageType:"String"},{queryable:!1,column:"vmcKind",storageType:"LowCardinality(String)"},{queryable:!1,column:"vmcModelId",storageType:"String"},{name:"providerAttemptSuccess",column:"success",storageType:"UInt8"},{name:"providerAttemptError",column:"error",storageType:"String"},{name:"providerAttemptStatusCode",column:"statusCode",storageType:"Int16"},{queryable:!1,column:"internalResponseStatusCode",storageType:"Int16"},{queryable:!1,column:"internalError",storageType:"String"},{queryable:!1,column:"providerRequestId",storageType:"String"},{queryable:!1,column:"providerResponseId",storageType:"String"},{name:"providerAttemptIsFinal",column:"isFinalAttempt",storageType:"UInt8"},{name:"providerAttemptRegion",column:"region",storageType:"LowCardinality(String)"},{name:"providerAttemptTimeout",column:"providerTimeout",storageType:"LowCardinality(String)"},{queryable:!1,column:"ipAddress",storageType:"String"},{name:"providerAttemptSafetyIdentifier",column:"safetyIdentifier",storageType:"String"},{name:"providerAttemptDevSafetyIdentifier",column:"devSafetyIdentifier",storageType:"String"}],measures:[{name:"providerAttemptResponseTimeMs",column:"responseTimeMs",storageType:"Float64"},{queryable:!1,column:"timeToFirstToolCallTokenMs",storageType:"Float64"},{name:"providerAttemptConfiguredTimeoutMs",column:"configuredTimeoutMs",storageType:"Int64"}],retention:"forever",sharedWith:["Vercel_AI"]}),bG=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_ai_gateway_tool_call_v1",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          ownerId String,
          projectId String,
          generationId String,
          gatewayRequestId String,
          toolCallId String,
          toolCallFactId String,
          toolCallIndex Int64,
          toolType String,
          toolName String,
          provider String,
          success Nullable(Bool),
          errorType String,
          error String,
          statusCode Nullable(Int64),
          internalResponseStatusCode Nullable(Int64),
          internalError String,
          responseTimeMs Float64,
          cost Nullable(String),
          resultCount Int64,
          requestedResults Int64,
          additionalUnits Int64
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,
      getSubcolumn(data_json, 'projectId') as projectId,

      -- Dimensions
      getSubcolumn(data_json, 'generationId') as generationId,
      getSubcolumn(data_json, 'gatewayRequestId') as gatewayRequestId,
      getSubcolumn(data_json, 'toolCallId') as toolCallId,
      getSubcolumn(data_json, 'toolCallFactId') as toolCallFactId,
      getSubcolumn(data_json, 'toolCallIndex') :: Int64 as toolCallIndex,
      getSubcolumn(data_json, 'toolType') :: LowCardinality(String) as toolType,
      getSubcolumn(data_json, 'toolName') :: LowCardinality(String) as toolName,
      getSubcolumn(data_json, 'provider') :: LowCardinality(String) as provider,
      if(isNotNull(getSubcolumn(data_json, 'success')), assumeNotNull(getSubcolumn(data_json, 'success')), 0) :: UInt8 as success,
      getSubcolumn(data_json, 'errorType') :: LowCardinality(String) as errorType,
      getSubcolumn(data_json, 'error') as error,
      if(isNotNull(getSubcolumn(data_json, 'statusCode')), assumeNotNull(getSubcolumn(data_json, 'statusCode')), -1) :: Int16 as statusCode,
      if(isNotNull(getSubcolumn(data_json, 'internalResponseStatusCode')), assumeNotNull(getSubcolumn(data_json, 'internalResponseStatusCode')), -1) :: Int16 as internalResponseStatusCode,
      getSubcolumn(data_json, 'internalError') as internalError,

      -- Measures
      getSubcolumn(data_json, 'responseTimeMs') :: Float64 as responseTimeMs,
      if(isNotNull(getSubcolumn(data_json, 'cost')), assumeNotNull(getSubcolumn(data_json, 'cost')), '0') :: Decimal(38, 10) as cost,
      getSubcolumn(data_json, 'resultCount') :: Int64 as resultCount,
      getSubcolumn(data_json, 'requestedResults') :: Int64 as requestedResults,
      getSubcolumn(data_json, 'additionalUnits') :: Int64 as additionalUnits
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'AI_GATEWAY_TOOL_CALL'`,tinybirdDatasource:"ai_gateway_tool_call_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"ownerId, toStartOfHour(timestamp), generationId",tinybirdEndpoint:"ep_ai_gateway_tool_call_raw_v1",tinybirdReadTokens:an,event:"aiGatewayToolCall",determineScopeBy:"owner",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{queryable:!1,column:"projectId",storageType:"String"},{name:"generationId",column:"generationId",storageType:"String"},{queryable:!1,column:"gatewayRequestId",storageType:"String"},{queryable:!1,column:"toolCallId",storageType:"String"},{queryable:!1,column:"toolCallFactId",storageType:"String"},{queryable:!1,column:"toolCallIndex",storageType:"Int64"},{name:"toolCallType",column:"toolType",storageType:"LowCardinality(String)"},{queryable:!1,column:"toolName",storageType:"LowCardinality(String)"},{name:"toolCallProvider",column:"provider",storageType:"LowCardinality(String)"},{name:"toolCallSuccess",column:"success",storageType:"UInt8"},{name:"toolCallErrorType",column:"errorType",storageType:"LowCardinality(String)"},{queryable:!1,column:"error",storageType:"String"},{name:"toolCallStatusCode",column:"statusCode",storageType:"Int16"},{queryable:!1,column:"internalResponseStatusCode",storageType:"Int16"},{queryable:!1,column:"internalError",storageType:"String"}],measures:[{name:"toolCallResponseTimeMs",column:"responseTimeMs",storageType:"Float64"},{name:"toolCallCost",column:"cost",storageType:"Decimal(38, 10)"},{name:"toolCallResultCount",column:"resultCount",storageType:"Int64"},{name:"toolCallRequestedResults",column:"requestedResults",storageType:"Int64"},{name:"toolCallAdditionalUnits",column:"additionalUnits",storageType:"Int64"}],retention:"forever",sharedWith:["Vercel_AI"]}),bH=new class{constructor(a){this.event=a.event,this.tinybirdWorkspace=a.tinybirdWorkspace,this.lastValuePartitionKey=a.datasourcePartitionKey,this.tinybirdEndpoint=a.tinybirdEndpoint,this.tinybirdReadTokens=a.tinybirdReadTokens,this.tinybirdDatasource=a.tinybirdDatasource,this.retention=a.retention,this.dataStart=a.dataStart,this.tinybirdPipe=a.tinybirdPipe}canServe(a){return!a.summaryOnly&&"top_by_summary"===a.limitRanking&&"truncate"===a.tailRollup&&(0,i.T)({spec:{allowedDimensions:["projectId","storeId","storeName"],allowedMeasures:["storeSizeBytes","storeSizeObjects"],allowedEvents:[this.event],oldestStartTime:this.retention,oldestStartDate:this.dataStart,allowedAggregations:f.x},query:a})}buildQuery(a){let b={...a.rollups},c=a.orderBy??Object.keys(a.rollups)[0],d=q(a),e=`
WITH
    storeName_table AS (
        ${(0,o.q)(a.scope)}
    ),
    -- Get data points with last known values for missing stores
    combined_data AS (
        -- Real data points within time range
        SELECT
            toStartOfInterval(timestamp, ${(0,m.W)(a.granularity)}) AS timestamp,
            projectId,
            storeId,
            toUInt8(1) AS _has_data,

            ${Object.entries(b).map(a=>{let[b,c]=a;return`argMin(${this.valueColumn(c)}, timestamp) AS ${b}`}).join(",\n    ")}
        FROM ${this.tinybirdEndpoint}
        WHERE
            timestamp >= ${(0,m.J)(a.startTime)}
            AND timestamp < ${(0,m.J)(a.endTime)}
        GROUP BY projectId, storeId, timestamp

        UNION ALL

        -- Last known values outside of time range for stores without an initial data point
        SELECT
            -- Put the row to the start of the time range
            ${(0,m.J)(a.startTime)} AS timestamp,
            lkv.projectId,
            lkv.storeId,
            toUInt8(1) AS _has_data,

            ${Object.keys(a.rollups).join(", ")}
        FROM
            (
                SELECT
                    storeId,
                    projectId,

                    ${Object.entries(b).map(a=>{let[b,c]=a;return`argMax(${this.valueColumn(c)}, timestamp) AS ${b}`}).join(",\n    ")}
                FROM ${this.tinybirdEndpoint}
                WHERE timestamp < ${(0,m.J)(a.startTime)}
                GROUP BY projectId, storeId
            ) AS lkv
        WHERE
            -- Only stores that don't have an initial data point
            lkv.storeId NOT IN (
                SELECT storeId
                FROM ${this.tinybirdEndpoint}
                WHERE toStartOfInterval(timestamp, ${(0,m.W)(a.granularity)}) = ${(0,m.J)(a.startTime)}
                GROUP BY storeId
            )
    ),
    -- Fill and join with store names
    -- _has_data is NOT in INTERPOLATE so filled rows get _has_data=0
    filled_data AS (
        SELECT *
        FROM combined_data
        ORDER BY projectId, storeId, timestamp
        WITH FILL
        FROM
            ${(0,m.J)(a.startTime)}
            TO ${(0,m.J)(a.endTime)}
            STEP ${(0,m.W)(a.granularity)}
            INTERPOLATE (${Object.keys(a.rollups).join(", ")})
    ),
    joined_data AS (
        SELECT
            fd.timestamp,
            fd.storeId,
            sn.storeName,

            ${Object.keys(b).map(a=>`if(sum(toUInt8(fd._has_data)) OVER (PARTITION BY fd.projectId, fd.storeId ORDER BY fd.timestamp ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) = 0, 0, fd.${a}) AS ${a}`).join(",\n    ")}
        FROM filled_data fd
        LEFT JOIN storeName_table sn ON fd.storeId = sn.storeId
    )
SELECT
  timestamp,
  ${a.groupBy.map(a=>`toNullable(${a}) as ${a},`).join("\n  ")}
  ${Object.entries(a.rollups).map(a=>{let[b,c]=a;return`${this.aggregationExpression(c,b)} as ${b}`}).join(",\n  ")},
  ${J(a,{partitionBy:a.groupBy.map(a=>`${a}`)})}
FROM joined_data
${T(a.filter?(0,m.U)(a.filter):null,a.whereSql)}
GROUP BY ${a.groupBy.map(a=>`${a}, `).join("")}timestamp
ORDER BY summary_${c} ${d}${a.groupBy.map(a=>`, ${a}`).join("")}, timestamp
${B(a,{enabled:a.groupBy.length>0,by:"timestamp"})}
`;return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,sql:e,params:K(a)}}valueColumn(a){switch(a.measure){case"storeSizeBytes":return"sizeInBytes";case"storeSizeObjects":return"objectCount";default:throw Error(`Unknown measure: ${a.measure} in ${JSON.stringify(a)}`)}}aggregationExpression(a,b){let c=a.filter?(0,m.U)(a.filter):void 0;return H(a,{ifExpression:c,expression:b})}buildSchemas(){let a=`
NODE materialization
SQL >
  WITH
    JSONExtract(data, 'Tuple (
      ownerId String,
      projectId String,
      storeId String,
      sizeInBytes Nullable(Int64),
      objectCount Nullable(Int64)
    )') AS data_json
  SELECT
    at as timestamp,
    getSubcolumn(data_json, 'ownerId') as ownerId,
    getSubcolumn(data_json, 'projectId') as projectId,
    -- Dimensions
    getSubcolumn(data_json, 'storeId') as storeId,
    -- Measures
    if(isNotNull(getSubcolumn(data_json, 'sizeInBytes')), assumeNotNull(getSubcolumn(data_json, 'sizeInBytes')), -1) :: Int64 as sizeInBytes,
    if(isNotNull(getSubcolumn(data_json, 'objectCount')), assumeNotNull(getSubcolumn(data_json, 'objectCount')), -1) :: Int64 as objectCount
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name in ('BLOB_STORE_USAGE', 'BLOB_STORE_USAGE_BETA')

TYPE MATERIALIZED
DATASOURCE ${this.tinybirdDatasource}
    `,b=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

SCHEMA >
    timestamp DateTime('UTC'),
    ownerId String,
    projectId String,
    storeId String,
    sizeInBytes Int64,
    objectCount Int64

ENGINE "MergeTree"
ENGINE_PARTITION_KEY "${this.lastValuePartitionKey}"
ENGINE_SORTING_KEY "toStartOfHour(timestamp), storeId, projectId"
ENGINE_TTL toDateTime(timestamp) + ${(0,m.W)(this.retention)}`,c=`
${this.tinybirdReadTokens.map(a=>`TOKEN ${a} READ`).join("\n")}

NODE endpoint
SQL >
  %
  {{ max_threads(Int32(threads, 16)) }}

  SELECT *
  FROM ${this.tinybirdDatasource}
  WHERE ownerId = {{ String(ownerId, required=True) }}
  AND ${v("projectIds","ownerId")}
`;return[{filename:`pipes/${this.tinybirdPipe}.pipe`,contents:a},{filename:`datasources/${this.tinybirdDatasource}.datasource`,contents:b},{filename:`endpoints/${this.tinybirdEndpoint}.pipe`,contents:c}]}}({tinybirdWorkspace:am,tinybirdReadTokens:an,tinybirdEndpoint:"ep_blob_state_v1",tinybirdPipe:"pipe_ufp_blob_size_raw",tinybirdDatasource:"blob_size_raw_v1",datasourcePartitionKey:"toYYYYMM(timestamp)",retention:{days:90},event:"blobStoreState"}),bI=new av({event:"functionExecution",tinybirdWorkspace:am,createTinybirdDatasource:!0,eventUsageQuery:(a,b)=>`
        SELECT
          ownerId,
          projectId,
          toStartOfInterval(timestamp, ${b}) as timestamp,
          '${a.event}' as eventType,
          count() as count
        FROM ${a.tinybirdDatasource}
        ANY LEFT JOIN (SELECT * FROM Vercel_Shared.projects_by_project_id__v1 FINAL) USING projectId
        WHERE {% if defined(time_bucket) %}
          timestamp = toStartOfFifteenMinutes(parseDateTimeBestEffort({{ String(time_bucket) }}))
        {% else %}
          timestamp = toStartOfFifteenMinutes(now() - ${b})
        {% end %}
        AND cause = 'function' -- Don't count middleware
        GROUP BY ALL
    `,materializations:[{name:"pipe_lambda_response_raw_v3",query:`
WITH
    JSONExtract(data, 'Tuple (
        sourcePath String,
        requestPath String,
        ownerId String,
        projectId String,
        deploymentId String,
        deploymentPlan LowCardinality(String),
        runtime Nullable(String),
        cause Nullable(String),
        requestId String,
        referer String,
        lambdaRegion LowCardinality(String),
        environment LowCardinality(String),
        method LowCardinality(String),
        requestHost String,
        statusCode Int16,
        dispatcher LowCardinality(String),
        publicIp String,
        userAgent String,
        errorCategory String,
        framework LowCardinality(String),
        frameworkVersion String,
        vercelRegion LowCardinality(String),
        pathType LowCardinality(String),
        serverActionName String,
        egressBytes Int64,
        ingressBytes Int64,
        rxBytes Nullable(Int64),
        txBytes Nullable(Int64),
        lambdaMemorySize Float64,
        lambdaBilledDurationMs Float64,
        cpuTime Nullable(Int64),
        cpuTimeInit Nullable(Int64),
        throttledDuration Nullable(Int64),
        throttledDurationInit Nullable(Int64),
        newCpuTime Nullable(Int64),
        newCpuTimeInit Nullable(Int64),
        wasCold Bool,
        startType LowCardinality(String),
        invocationId String,
        timeToFirstByte Int64,
        startTime Int64,
        maxMemoryUsed Int64,
        n1mc Bool,
        concurrency Nullable(Int64),
        timeToHandler Nullable(Int64),
        rustyTimeToHandler Nullable(Int64),
        isAdditionalRequest Bool,
        lambdaName String,
        maxConcurrency Nullable(Int64),
        billedDurationMs Int32,
        requestDurationMs Int32,
        maxDuration Nullable(Int64),
        waitUntilDurationMs Nullable(Int64),
        bridgeVersion LowCardinality(String),
        totalRequests Nullable(Int64),
        instanceId String,
        middlewareAction LowCardinality(String),
        middlewareActionTarget String,
        coldStartDurationMs Nullable(Int64),
        peakFileDescriptors Nullable(Int64),
        lambdaRequestId String,
        forcedHive Bool
    )') AS data_json,
    getSubcolumn(data_json, 'sourcePath') as sourcePath,
    -- Ideally normalization is done upstream
    if(sourcePath = '', '/', if(startsWith(sourcePath,'/'), sourcePath, concat('/', sourcePath))) as normalizedSourcePath,
    replaceRegexpOne(normalizedSourcePath, '/_next/data/([^/]+)/', '/_next/data/[buildId]/') as source_norm,
    replaceRegexpAll(source_norm, '(\\.rsc|\\.prefetch)$', '') as route,
    getSubcolumn(data_json, 'requestPath') AS requestPathString,
    extractKeyValuePairs(
        left(queryString(decodeURLComponent(requestPathString)), 256), '=', '&'
    ) as requestSearchParams
SELECT
    at AS timestamp,
    getSubcolumn(data_json, 'ownerId') AS ownerId,
    getSubcolumn(data_json, 'projectId') AS projectId,
    getSubcolumn(data_json, 'deploymentId') AS deploymentId,
    getSubcolumn(data_json, 'deploymentPlan')::LowCardinality(String) AS deploymentPlan,
    toLowCardinality(if(isNotNull(getSubcolumn(data_json, 'runtime')), assumeNotNull(getSubcolumn(data_json, 'runtime')), 'nodejs')) AS runtime,
    toLowCardinality(if(isNotNull(getSubcolumn(data_json, 'cause')), assumeNotNull(getSubcolumn(data_json, 'cause')), 'function')) AS cause,
    splitByString('::', getSubcolumn(data_json, 'requestId'))[-1] AS requestId,
    route,
    cutQueryString(requestPathString) as requestPath,
    'lambda' as provider,
    requestSearchParams,
    toLowCardinality(
      multiIf(
        endsWith(sourcePath, '.rsc'),
        'rsc',
        endsWith(sourcePath, '.prefetch'),
        'prefetch',
        'default'
      )
    ) as invocationType,
    getSubcolumn(data_json, 'referer') as referer,
    domain(referer) as referrerHostname,
    getSubcolumn(data_json, 'lambdaRegion')::LowCardinality(String) AS lambdaRegion,
    getSubcolumn(data_json, 'environment')::LowCardinality(String) AS environment,
    getSubcolumn(data_json, 'method')::LowCardinality(String) AS requestMethod,
    getSubcolumn(data_json, 'requestHost') AS requestHost,
    getSubcolumn(data_json, 'statusCode')::Int16 AS statusCode,
    getSubcolumn(data_json, 'dispatcher')::LowCardinality(String) AS dispatcher,
    getSubcolumn(data_json, 'publicIp') AS publicIp,
    getSubcolumn(data_json, 'userAgent') AS userAgent,
    getSubcolumn(data_json, 'errorCategory') AS errorCategory,
    getSubcolumn(data_json, 'framework')::LowCardinality(String) AS framework,
    getSubcolumn(data_json, 'frameworkVersion') AS frameworkVersion,
    getSubcolumn(data_json, 'vercelRegion')::LowCardinality(String) AS vercelRegion,
    getSubcolumn(data_json, 'pathType')::LowCardinality(String) AS pathType,
    getSubcolumn(data_json, 'serverActionName') AS serverActionName,
    getSubcolumn(data_json, 'egressBytes') AS egressBytes,
    getSubcolumn(data_json, 'ingressBytes') AS ingressBytes,
    if(isNotNull(getSubcolumn(data_json, 'rxBytes')), assumeNotNull(getSubcolumn(data_json, 'rxBytes')), -1) AS rxBytes,
    if(isNotNull(getSubcolumn(data_json, 'txBytes')), assumeNotNull(getSubcolumn(data_json, 'txBytes')), -1) AS txBytes,
    getSubcolumn(data_json, 'lambdaMemorySize') AS lambdaMemorySize,
    getSubcolumn(data_json, 'lambdaBilledDurationMs') AS lambdaBilledDurationMs,
    if(isNotNull(getSubcolumn(data_json, 'cpuTime')), assumeNotNull(getSubcolumn(data_json, 'cpuTime')), -1) AS cpuTime,
    if(isNotNull(getSubcolumn(data_json, 'cpuTimeInit')), assumeNotNull(getSubcolumn(data_json, 'cpuTimeInit')), -1) AS cpuTimeInit,
    if(isNotNull(getSubcolumn(data_json, 'throttledDuration')), assumeNotNull(getSubcolumn(data_json, 'throttledDuration')), -1) AS throttledDuration,
    if(isNotNull(getSubcolumn(data_json, 'throttledDurationInit')), assumeNotNull(getSubcolumn(data_json, 'throttledDurationInit')), -1) AS throttledDurationInit,
    if(isNotNull(getSubcolumn(data_json, 'newCpuTime')), toInt32(assumeNotNull(getSubcolumn(data_json, 'newCpuTime'))), -1) AS newCpuTime,
    if(isNotNull(getSubcolumn(data_json, 'newCpuTimeInit')), toInt32(assumeNotNull(getSubcolumn(data_json, 'newCpuTimeInit'))), -1) AS newCpuTimeInit,
    getSubcolumn(data_json, 'wasCold') AS wasCold,
    getSubcolumn(data_json, 'startType')::LowCardinality(String) AS startType,
    getSubcolumn(data_json, 'invocationId') AS invocationId,
    getSubcolumn(data_json, 'timeToFirstByte') as timeToFirstByte,
    getSubcolumn(data_json, 'startTime') as startTime,
    getSubcolumn(data_json, 'maxMemoryUsed') as maxMemoryUsed,
    getSubcolumn(data_json, 'n1mc') AS n1mc,
    if(isNotNull(getSubcolumn(data_json, 'concurrency')), toUInt8(assumeNotNull(getSubcolumn(data_json, 'concurrency'))), 1) AS concurrency,
    if(isNotNull(getSubcolumn(data_json, 'timeToHandler')), toInt32(assumeNotNull(getSubcolumn(data_json, 'timeToHandler'))), -1) AS timeToHandler,
    if(isNotNull(getSubcolumn(data_json, 'rustyTimeToHandler')), toInt32(assumeNotNull(getSubcolumn(data_json, 'rustyTimeToHandler'))), -1) AS rustyTimeToHandler,
    getSubcolumn(data_json, 'isAdditionalRequest') AS isAdditionalRequest,
    getSubcolumn(data_json, 'lambdaName') AS lambdaName,
    if(
      isNotNull(getSubcolumn(data_json, 'maxConcurrency')), toUInt8(assumeNotNull(getSubcolumn(data_json, 'maxConcurrency'))), 1
    ) AS maxConcurrency,
    getSubcolumn(data_json, 'billedDurationMs') AS billedDurationMs,
    getSubcolumn(data_json, 'requestDurationMs') AS requestDurationMs,
    if(isNotNull(getSubcolumn(data_json, 'maxDuration')), toInt32(assumeNotNull(getSubcolumn(data_json, 'maxDuration'))), -1) AS maxDuration,
    if(
      isNotNull(getSubcolumn(data_json, 'waitUntilDurationMs')), toInt32(assumeNotNull(getSubcolumn(data_json, 'waitUntilDurationMs'))), -1
    ) AS waitUntilDurationMs,
    getSubcolumn(data_json, 'bridgeVersion')::LowCardinality(String) AS bridgeVersion,
    if(
      isNotNull(getSubcolumn(data_json, 'totalRequests')), toUInt16(assumeNotNull(getSubcolumn(data_json, 'totalRequests'))), 1
    ) AS totalRequests,
    getSubcolumn(data_json, 'instanceId') AS instanceId,
    getSubcolumn(data_json, 'middlewareAction')::LowCardinality(String) AS middlewareAction,
    getSubcolumn(data_json, 'middlewareActionTarget') AS middlewareActionTarget,
    if(
      isNotNull(getSubcolumn(data_json, 'coldStartDurationMs')), toInt32(assumeNotNull(getSubcolumn(data_json, 'coldStartDurationMs'))), -1
    ) AS coldStartDurationMs,
    if(isNotNull(getSubcolumn(data_json, 'peakFileDescriptors')), toInt32(assumeNotNull(getSubcolumn(data_json, 'peakFileDescriptors'))), -1) AS peakFileDescriptors,
    getSubcolumn(data_json, 'lambdaRequestId') AS lambdaRequestId,
    getSubcolumn(data_json, 'forcedHive') AS forcedHive

FROM Vercel_Shared.hfi_usage_facts_lambda_response
WHERE at >= '2025-06-20 19:00:00'
    `},{name:"mv_edge_worker_response_v3",query:`
WITH
    JSONExtract(data, 'Tuple (
        clientRequestPath String,
        sourceName String,
        projectId String,
        ownerId String,
        deploymentId String,
        deploymentPlan String,
        vercelId String,
        environment String,
        middlewareAction String,
        middlewareActionTarget String,
        clientRequestHost Nullable(String),
        clientRequestMethod Nullable(String),
        clientRequestReferer String,
        responseStatus Nullable(Int64),
        clientRequestUserAgent String,
        invocationType String,
        vercelRegion String,
        computeRegion String,
        startType String,
        ingressBytes Nullable(Int64),
        egressBytes Nullable(Int64),
        wallTimeMicroseconds Nullable(Float64),
        timeToFirstByteMs Nullable(Int64),
        cpuTimeMicroseconds Nullable(Int64),
        newCpuTime Nullable(Int64),
        functionName Nullable(String),
        n1mc Nullable(Bool),
        timeToHandler Nullable(Int64),
        isAdditionalRequest Nullable(Bool),
        concurrency Nullable(UInt64),
        maxConcurrency Nullable(UInt64),
        bridgeVersion String,
        totalRequests Nullable(UInt64),
        invocationId String,
        instanceId String,
        coldStartDurationMs Nullable(Int64),
        lambdaRequestId String
    )') AS data_json,
    -- Existing logic to extract path components if needed
    extractAllGroups(getSubcolumn(data_json, 'clientRequestPath'), '^/([^/]+)/([^/]+)/([^/]+)/([^/]+)(/.*)?$') AS clientRequestPathGroups,
    -- Existing logic to calculate route
    getSubcolumn(data_json, 'sourceName') as sourcePath,
    if(startsWith(sourcePath,'/'), sourcePath, concat('/', sourcePath)) as normalizedSourcePath,
    replaceRegexpOne(normalizedSourcePath, '/_next/data/([^/]+)/', '/_next/data/[buildId]/') as source_norm,
    replaceRegexpAll(source_norm, '(\\.rsc|\\.prefetch)$', '') as route
SELECT
    -- Core Identifiers & Context
    at AS timestamp,
    getSubcolumn(data_json, 'projectId') AS projectId,
    getSubcolumn(data_json, 'ownerId') AS ownerId,
    getSubcolumn(data_json, 'deploymentId') AS deploymentId,
    toLowCardinality(getSubcolumn(data_json, 'deploymentPlan')) AS deploymentPlan,
    splitByString('::', getSubcolumn(data_json, 'vercelId'))[-1] AS requestId, -- Use vercelId
    toLowCardinality(getSubcolumn(data_json, 'environment')) AS environment,

    -- Middleware Specifics
    toLowCardinality(getSubcolumn(data_json, 'middlewareAction')) AS middlewareAction,
    getSubcolumn(data_json, 'middlewareActionTarget') AS middlewareActionTarget,

    -- Request Details
    if(
        isNotNull(getSubcolumn(data_json, 'clientRequestHost')),
        assumeNotNull(getSubcolumn(data_json, 'clientRequestHost')),
        if(
            length(clientRequestPathGroups) > 0,
            clientRequestPathGroups[1][4],
            ''
        )
    ) AS requestHost,
    if(
        length(clientRequestPathGroups) > 0,
        coalesce(clientRequestPathGroups[1][5], getSubcolumn(data_json, 'clientRequestPath')),
        getSubcolumn(data_json, 'clientRequestPath')
    ) AS requestPath,
    toLowCardinality(
        if(
            isNotNull(getSubcolumn(data_json, 'clientRequestMethod')),
            assumeNotNull(getSubcolumn(data_json, 'clientRequestMethod')),
            if(
                length(clientRequestPathGroups) > 0,
                clientRequestPathGroups[1][2],
                'GET' -- Default to GET if no method found
            )
        )
    ) AS requestMethod,
    route,
    getSubcolumn(data_json, 'clientRequestReferer') AS referer,
    domain(referer) AS referrerHostname,
    if(isNotNull(getSubcolumn(data_json, 'responseStatus')), assumeNotNull(getSubcolumn(data_json, 'responseStatus')), 200)::Int16 AS statusCode,

    -- Client Details
    '' AS publicIp,
    getSubcolumn(data_json, 'clientRequestUserAgent') AS userAgent,

    -- Execution Location & Type
    if(isNotNull(getSubcolumn(data_json, 'functionName')), 'lambda', 'cf') as provider,
    if(getSubcolumn(data_json, 'invocationType') = 'middleware', 'middleware', 'function') as cause,
    'edge' AS runtime,
    toLowCardinality(getSubcolumn(data_json, 'vercelRegion')) AS vercelRegion,
    toLowCardinality(getSubcolumn(data_json, 'computeRegion')) AS lambdaRegion,
    toLowCardinality(getSubcolumn(data_json, 'startType')) AS startType,

    -- Performance & Resource Measures
    if(isNotNull(getSubcolumn(data_json, 'ingressBytes')), assumeNotNull(getSubcolumn(data_json, 'ingressBytes')), 0)::Int64 AS ingressBytes,
    if(isNotNull(getSubcolumn(data_json, 'egressBytes')), assumeNotNull(getSubcolumn(data_json, 'egressBytes')), 0)::Int64 AS egressBytes,
    if(isNotNull(getSubcolumn(data_json, 'wallTimeMicroseconds')), assumeNotNull(getSubcolumn(data_json, 'wallTimeMicroseconds')) / 1000.0, 0.0)::Int32 AS requestDurationMs,
    if(isNotNull(getSubcolumn(data_json, 'timeToFirstByteMs')), assumeNotNull(getSubcolumn(data_json, 'timeToFirstByteMs')), 0)::Int64 AS timeToFirstByte,
    if(isNotNull(getSubcolumn(data_json, 'cpuTimeMicroseconds')), assumeNotNull(getSubcolumn(data_json, 'cpuTimeMicroseconds')) / 1000, -1)::Int64 AS cpuTime,
    if(isNotNull(getSubcolumn(data_json, 'newCpuTime')), assumeNotNull(getSubcolumn(data_json, 'newCpuTime')), -1)::Int64 AS newCpuTime,

    -1::Int64 AS cpuTimeInit,
    -1::Int64 AS throttledDuration,
    -1::Int32 AS lambdaMemorySize,
    -1::Int32 AS maxMemoryUsed,
    -1::Int32 AS billedDurationMs,
    -1::Int32 AS waitUntilDurationMs,

    -- Internal/Debugging Fields
    toLowCardinality('') AS errorCategory,
    toLowCardinality('') AS framework,
    '' AS frameworkVersion,
    assumeNotNull(getSubcolumn(data_json, 'functionName')) AS lambdaName,
    if(isNotNull(getSubcolumn(data_json, 'n1mc')), assumeNotNull(getSubcolumn(data_json, 'n1mc')), 0)::UInt8 AS n1mc,
    if(isNotNull(getSubcolumn(data_json, 'timeToHandler')), assumeNotNull(getSubcolumn(data_json, 'timeToHandler')), -1)::Int32 AS timeToHandler,
    -1::Int32 AS rustyTimeToHandler,
    if(isNotNull(getSubcolumn(data_json, 'isAdditionalRequest')), assumeNotNull(getSubcolumn(data_json, 'isAdditionalRequest')), 0)::UInt8 AS isAdditionalRequest,
    if(isNotNull(getSubcolumn(data_json, 'concurrency')), assumeNotNull(getSubcolumn(data_json, 'concurrency')), 1)::UInt8 AS concurrency,
    if(isNotNull(getSubcolumn(data_json, 'maxConcurrency')), assumeNotNull(getSubcolumn(data_json, 'maxConcurrency')), 1)::UInt8 AS maxConcurrency,
    toLowCardinality(getSubcolumn(data_json, 'bridgeVersion')) AS bridgeVersion,
    if(isNotNull(getSubcolumn(data_json, 'totalRequests')), assumeNotNull(getSubcolumn(data_json, 'totalRequests')), 1)::UInt16 AS totalRequests,
    getSubcolumn(data_json, 'invocationId') AS invocationId,
    getSubcolumn(data_json, 'instanceId') AS instanceId,
    if(
      isNotNull(getSubcolumn(data_json, 'coldStartDurationMs')), toInt32(assumeNotNull(getSubcolumn(data_json, 'coldStartDurationMs'))), -1
    ) AS coldStartDurationMs,
    getSubcolumn(data_json, 'lambdaRequestId') AS lambdaRequestId

FROM Vercel_Shared.hfi_usage_facts_edge_worker_response where at >= '2025-06-20 19:00:00'
    `}],tinybirdDatasource:"function_execution_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMMDD(timestamp)",tinybirdDatasourceSortingKey:"cause, projectId, toStartOfHour(timestamp), route",tinybirdEndpoint:"ep_function_execution_raw_v1",tinybirdReadTokens:an,sharedWith:["Vercel_Shared","Vercel_S3_Export","Vercel_Datadog","Vercel_Edge"],determineScopeBy:"project",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},{name:"deploymentId",storageType:"String"},{queryable:!1,column:"deploymentPlan",storageType:"LowCardinality(String)"},{name:"runtime",storageType:"LowCardinality(String)"},{name:"provider",storageType:"LowCardinality(String)"},{name:"cause",storageType:"LowCardinality(String)"},{queryable:!1,column:"requestId",storageType:"String"},{name:"environment",storageType:"LowCardinality(String)"},{name:"requestHostname",column:"requestHost",storageType:"String"},{name:"requestMethod",column:"requestMethod",storageType:"LowCardinality(String)"},{name:"requestPath",storageType:"String"},{queryable:!1,column:"requestSearchParams",storageType:"Map(String, String)"},{name:"referrerUrl",column:"referer",storageType:"String"},{name:"referrerHostname",storageType:"String"},{queryable:!1,column:"invocationType",storageType:"LowCardinality(String)"},{name:"httpStatus",column:"statusCode",storageType:"Int16"},{queryable:!1,column:"dispatcher",storageType:"LowCardinality(String)"},{name:"clientIp",column:"publicIp",storageType:"String"},{name:"clientUserAgent",column:"userAgent",storageType:"String"},{name:"errorCode",column:"errorCategory",storageType:"String"},{queryable:!1,column:"framework",storageType:"LowCardinality(String)",defaultValue:""},{queryable:!1,column:"frameworkVersion",storageType:"String",defaultValue:""},{name:"edgeNetworkRegion",column:"vercelRegion",storageType:"LowCardinality(String)"},{name:"functionRegion",column:"lambdaRegion",storageType:"LowCardinality(String)"},{name:"pathType",storageType:"LowCardinality(String)"},{name:"route",storageType:"String"},{name:"functionStartType",column:"startType",storageType:"LowCardinality(String)"},{queryable:!1,column:"invocationId",storageType:"String"},{queryable:!1,column:"lambdaName",storageType:"String"},{queryable:!1,column:"bridgeVersion",storageType:"LowCardinality(String)"},{queryable:!1,column:"instanceId",storageType:"String"},{queryable:!1,column:"wasCold",storageType:"UInt8"},{queryable:!1,column:"n1mc",storageType:"UInt8"},{queryable:!1,column:"concurrency",storageType:"UInt8"},{queryable:!1,column:"timeToHandler",storageType:"Int32"},{queryable:!1,column:"rustyTimeToHandler",storageType:"Int32"},{queryable:!1,column:"isAdditionalRequest",storageType:"UInt8"},{queryable:!1,column:"maxConcurrency",storageType:"UInt8"},{name:"middlewareAction",storageType:"LowCardinality(String)",defaultValue:""},{name:"middlewareActionTarget",storageType:"String",defaultValue:""},{name:"serverActionName",storageType:"String",defaultValue:""},{queryable:!1,column:"lambdaRequestId",storageType:"String",defaultValue:""},{queryable:!1,column:"forcedHive",storageType:"UInt8",defaultValue:0}],measures:[{name:"fotOutBytes",column:"egressBytes",storageType:"Int64"},{name:"fotInBytes",column:"ingressBytes",storageType:"Int64"},{queryable:!1,column:"rxBytes",storageType:"Int64"},{queryable:!1,column:"txBytes",storageType:"Int64"},{name:"functionDurationMs",column:"lambdaBilledDurationMs",storageType:"Float64"},{name:"functionCpuTimeMs",column:"newCpuTime",storageType:"Int64"},{name:"functionCpuTimeInitMs",column:"newCpuTimeInit",storageType:"Int64"},{name:"legacyCpuTimeMs",column:"cpuTime",storageType:"Int64",queryable:!1},{name:"legacyCpuTimeInitMs",column:"cpuTimeInit",storageType:"Int64",queryable:!1},{name:"peakMemoryMb",column:"maxMemoryUsed",storageType:"Int64"},{name:"provisionedMemoryMb",column:"lambdaMemorySize",storageType:"Float64"},{name:"ttfbMs",column:"timeToFirstByte",storageType:"Int64"},{name:"cpuThrottleMs",column:"throttledDuration",storageType:"Int64"},{queryable:!1,column:"throttledDurationInit",storageType:"Int64"},{queryable:!1,column:"startTime",storageType:"Int64"},{name:"billedDurationMs",column:"billedDurationMs",storageType:"Int32"},{name:"requestDurationMs",column:"requestDurationMs",storageType:"Int32"},{column:"maxDuration",storageType:"Int32",defaultValue:-1,queryable:!1},{name:"waitUntilDurationMs",column:"waitUntilDurationMs",storageType:"Int32"},{queryable:!1,column:"totalRequests",storageType:"UInt16"},{name:"coldStartDurationMs",column:"coldStartDurationMs",storageType:"Int32",defaultValue:-1,queryable:!1},{name:"peakFileDescriptors",column:"peakFileDescriptors",storageType:"Int32",defaultValue:-1,queryable:!1}],retention:{days:64}}),bJ=new av({event:"queueOperation",tinybirdWorkspace:am,createTinybirdDatasource:!0,tinybirdPipe:"pipe_queue_operation_raw_v1",tinybirdPipeQuery:`
WITH
    JSONExtract(data, 'Tuple (
        ownerId String,
        projectId String,
        environment String,
        queueName String,
        region String,
        consumerGroup String,
        messageId String,
        ignoredReason String,
        emptyReason String,
        url String,
        contentType String,
        createdAt Nullable(String),
        visibilityTimeout Nullable(Int64),
        deliveryCount Nullable(Int64),
        retentionSeconds Nullable(Int64),
        duplicated Bool
    )') AS data_json
SELECT
    at AS timestamp,
    getSubcolumn(data_json, 'ownerId') AS ownerId,
    getSubcolumn(data_json, 'projectId') AS projectId,
    toLowCardinality(getSubcolumn(data_json, 'environment')) AS environment,
    getSubcolumn(data_json, 'queueName') AS queueName,
    toLowCardinality(getSubcolumn(data_json, 'region')) AS region,
    getSubcolumn(data_json, 'consumerGroup') AS consumerGroup,
    getSubcolumn(data_json, 'messageId') AS messageId,

    -- Event type from name field
    name AS eventType,

    -- QUEUE_DELETED and QUEUE_VISIBILITY_CHANGED fields
    -- toLowCardinality(getSubcolumn(data_json, 'ignoredReason')) AS ignoredReason,

    -- QUEUE_EMPTY fields
    -- toLowCardinality(getSubcolumn(data_json, 'emptyReason')) AS emptyReason,

    -- QUEUE_NOTIFIED fields
    getSubcolumn(data_json, 'url') AS notificationUrl,

    -- QUEUE_RECEIVED fields
    getSubcolumn(data_json, 'contentType') AS contentType,
    --   assumeNotNull(getSubcolumn(data_json, 'createdAt')) AS createdAt,
    if(isNotNull(getSubcolumn(data_json, 'visibilityTimeout')), assumeNotNull(getSubcolumn(data_json, 'visibilityTimeout'))::Int32, -1) AS visibilityTimeout,
    if(isNotNull(getSubcolumn(data_json, 'deliveryCount')), assumeNotNull(getSubcolumn(data_json, 'deliveryCount'))::Int32, -1) AS deliveryCount,

    if(isNotNull(getSubcolumn(data_json, 'createdAt')), age('ms', parseDateTimeBestEffort(assumeNotNull(getSubcolumn(data_json, 'createdAt'))), at), -1)::Int32 AS messageAgeMs,

    -- QUEUE_SENT fields
    if(isNotNull(getSubcolumn(data_json, 'retentionSeconds')), assumeNotNull(getSubcolumn(data_json, 'retentionSeconds')), -1)::Int32 AS retentionSeconds
    -- getSubcolumn(data_json, 'duplicated') AS duplicated

FROM Vercel_Shared.hfi_usage_facts_v2
WHERE
    name IN (
        'QUEUE_DELETED',
        'QUEUE_EMPTY',
        'QUEUE_LEASE_EXPIRED',
        'QUEUE_NOTIFIED',
        'QUEUE_RECEIVED',
        'QUEUE_SENT',
        'QUEUE_VISIBILITY_CHANGED'
    )
`,tinybirdDatasource:"queue_operation_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMMDD(timestamp)",tinybirdDatasourceSortingKey:"ownerId, eventType, toStartOfHour(timestamp), queueName",tinybirdEndpoint:"ep_queue_operation_raw_v1",tinybirdReadTokens:an,determineScopeBy:"project",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},{name:"environment",storageType:"LowCardinality(String)"},{name:"queueName",storageType:"String"},{name:"queueRegion",column:"region",storageType:"LowCardinality(String)"},{name:"consumerGroup",storageType:"String"},{name:"messageId",storageType:"String"},{name:"eventType",storageType:"LowCardinality(String)"},{name:"notificationUrl",storageType:"String"},{name:"contentType",storageType:"LowCardinality(String)"}],measures:[{name:"visibilityTimeout",storageType:"Int32"},{name:"deliveryCount",storageType:"Int32"},{name:"retentionSeconds",storageType:"Int32"},{name:"messageAgeMs",storageType:"Int32"}],retention:{days:182}});function bK(a){return`getSubcolumn(metadata_json, '${a}')`}var bL=`
    getSubcolumn(data_json, 'cellId') AS cellId,
    getSubcolumn(data_json, 'hiveId') AS hiveId,
    getSubcolumn(data_json, 'env') AS region,
    getSubcolumn(data_json, 'realm') AS realm`,bM="age('ms', parseDateTimeBestEffort(getSubcolumn(data_json, 'periodStartedAt')), at)::Int64",bN=`(getSubcolumn(data_json, 'cpuRequested') * ${bM})::Int64`;function bO(a){return`(getSubcolumn(data_json, '${a}')::Float64 / 1073741824) * (${bM}::Float64 / 3600000)`}var bP=`
    -- CPU time deltas (milliseconds; CPU-ms is core-time)
    getSubcolumn(data_json, 'cpuTotalTimeMs')::Int64 AS cpuTotalTimeMs,
    if(${bN} > 0, (getSubcolumn(data_json, 'cpuTotalTimeMs')::Float64 / ${bN}::Float64) * 100, 0)::Float64 AS cpuUsage,
    getSubcolumn(data_json, 'cpuVMTimeMs')::Int64 AS cpuVMTimeMs,
    getSubcolumn(data_json, 'cpuNetworkProxyTimeMs')::Int64 AS cpuNetworkProxyTimeMs,
    getSubcolumn(data_json, 'cpuManagerTimeMs')::Int64 AS cpuManagerTimeMs,

    -- vCPU counts normalized to core-time over the period (vCPU x periodDurationMs)
    ${bN} AS cpuRequestedTimeMs,
    (getSubcolumn(data_json, 'cpuAllocated') * ${bM})::Int64 AS cpuAllocatedTimeMs,

    -- Memory x period duration, gigabyte-hours
    (${bO("memoryPeakBytes")})::Float64 AS memoryPeakGbHr,
    (${bO("memoryAllocated")})::Float64 AS memoryAllocatedGbHr,
    (${bO("memoryRequested")})::Float64 AS memoryRequestedGbHr,

    -- Network (delta, bytes)
    getSubcolumn(data_json, 'publicIngressBytes')::Int64 AS publicIngressBytes,
    getSubcolumn(data_json, 'publicEgressBytes')::Int64 AS publicEgressBytes,
    getSubcolumn(data_json, 'privateIngressBytes')::Int64 AS privateIngressBytes,
    getSubcolumn(data_json, 'privateEgressBytes')::Int64 AS privateEgressBytes,

    -- Point-in-time memory gauge (bytes)
    ifNull(getSubcolumn(data_json, 'memoryUsedBytes'), -1)::Int64 AS memoryUsedBytes`,bQ=new av({event:(b={event:"sandboxUsage",name:"sandbox",metadataSelect:`    ${bK("ownerId")} AS ownerId,
    ${bK("projectId")} AS projectId,
    ${bK("sandboxId")} AS sandboxSessionId,
    ${bK("sandboxName")} AS sandboxName`,metadataDimensions:[{name:"sandboxSessionId",storageType:"String"},{name:"sandboxName",storageType:"String"}],whereClause:`${bK("sandboxId")} != ''`,sortingKeySuffix:"sandboxSessionId"}).event,tinybirdWorkspace:am,createTinybirdDatasource:!0,tinybirdPipe:`pipe_cell_usage_${b.name}_raw_v1`,tinybirdPipeQuery:`
WITH
    JSONExtract(data, 'Tuple (
        metadata String,
        cellId String,
        hiveId String,
        env String,
        realm String,
        periodStartedAt String,
        cpuRequested Int64,
        cpuTotalTimeMs Int64,
        cpuVMTimeMs Int64,
        cpuNetworkProxyTimeMs Int64,
        cpuManagerTimeMs Int64,
        cpuAllocated Int64,
        memoryPeakBytes Int64,
        memoryUsedBytes Nullable(Int64),
        memoryAllocated Int64,
        memoryRequested Int64,
        publicIngressBytes Int64,
        publicEgressBytes Int64,
        privateIngressBytes Int64,
        privateEgressBytes Int64,
        cellState String
    )') AS data_json,
    JSONExtract(getSubcolumn(data_json, 'metadata'), 'Tuple (
        ownerId String,
        projectId String,
        sandboxId String,
        sandboxName String
    )') AS metadata_json
SELECT
    at AS timestamp,
${b.metadataSelect},

    -- Cell identity
${bL},

${bP}

FROM Vercel_Shared.hfi_usage_facts_v2
WHERE
    name = 'CELL_USAGE'
    -- Steady-state only; drop startup/booting/shutdown lifecycle emissions.
    AND getSubcolumn(data_json, 'cellState') = 'ready'
    AND ${b.whereClause}
`,tinybirdDatasource:`cell_usage_${b.name}_raw_v1`,tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:`ownerId, projectId, toStartOfHour(timestamp), ${b.sortingKeySuffix}`,tinybirdEndpoint:`ep_cell_usage_${b.name}_raw_v1`,tinybirdReadTokens:an,determineScopeBy:"project",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},...b.metadataDimensions,{queryable:!1,column:"cellId",storageType:"String"},{queryable:!1,column:"hiveId",storageType:"LowCardinality(String)"},{queryable:!1,column:"region",storageType:"LowCardinality(String)"},{queryable:!1,column:"realm",storageType:"LowCardinality(String)"}],measures:[{name:"cpuTotalTimeMs",storageType:"Int64"},{name:"cpuUsage",storageType:"Float64"},{queryable:!1,column:"cpuVMTimeMs",storageType:"Int64"},{queryable:!1,column:"cpuNetworkProxyTimeMs",storageType:"Int64"},{queryable:!1,column:"cpuManagerTimeMs",storageType:"Int64"},{queryable:!1,column:"cpuRequestedTimeMs",storageType:"Int64"},{queryable:!1,column:"cpuAllocatedTimeMs",storageType:"Int64"},{name:"memoryPeakGbHr",storageType:"Float64"},{queryable:!1,column:"memoryAllocatedGbHr",storageType:"Float64"},{name:"memoryRequestedGbHr",storageType:"Float64"},{name:"publicIngressBytes",storageType:"Int64"},{name:"publicEgressBytes",storageType:"Int64"},{queryable:!1,column:"privateIngressBytes",storageType:"Int64"},{queryable:!1,column:"privateEgressBytes",storageType:"Int64"},{name:"memoryUsedBytes",storageType:"Int64",defaultValue:-1}],retention:{days:182}}),bR="schedule_observability.schedule_operations_raw_v1",bS={days:90},bT=new class extends av{constructor(){super({event:"scheduleOperation",tinybirdWorkspace:am,createTinybirdDatasource:!1,tinybirdDatasource:bR,tinybirdEndpoint:"schedule_operations_raw_v1_clickhouse",tinybirdReadTokens:an,determineScopeBy:"project",dimensions:[{name:"projectId",column:"projectId",storageType:"String"},{name:"scheduleEventType",column:"eventType",storageType:"String"},{name:"requestId",column:"requestId",storageType:"String"},{name:"deploymentId",column:"deploymentId",storageType:"String"},{name:"errorCode",column:"errorCode",storageType:"String"},{name:"scheduleId",column:"scheduleId",storageType:"String"},{name:"scheduleName",column:"name",storageType:"String"},{name:"scheduleNamespace",column:"namespace",storageType:"String"},{name:"scheduleTrack",column:"trackRef",storageType:"String"},{name:"scheduleSource",column:"source",storageType:"String"},{name:"invokeSource",column:"invokeSource",storageType:"String"},{name:"scheduleTargetType",column:"targetType",storageType:"String"},{name:"scheduleTarget",column:"targetRef",storageType:"String"},{name:"scheduleExpressionType",column:"expressionType",storageType:"String"},{name:"scheduleTimezone",column:"timezone",storageType:"String"},{name:"singleAtInput",column:"singleAtInput",storageType:"String"},{name:"singleAtResolution",column:"singleAtResolution",storageType:"String"},{name:"scheduleExecutionId",column:"executionId",storageType:"String"}],measures:[N("scheduleExecutions","eventType IN ('fired', 'succeeded', 'failed')"),N("scheduleSucceeded","eventType IN ('fired', 'succeeded')"),N("scheduleFailed","eventType = 'failed'"),N("scheduleSkipped","eventType = 'skipped'"),N("scheduleCreated","eventType = 'created'"),N("scheduleUpdated","eventType = 'updated'"),N("scheduleDeleted","eventType = 'deleted'"),{name:"scheduleDispatchDurationMs",derivationSql:"CASE WHEN eventType IN ('fired', 'succeeded', 'failed') THEN durationMs ELSE NULL END"}],retention:bS})}canServe(a){return("owner"===a.scope.type||"project"===a.scope.type)&&!(0,n.k)(a).includes("projectName")&&super.canServe(a)}buildQuery(a){let b=this.buildInnerProjection(a),c=X(a).trim(),d=`_ AS (
${b}
)`,e=c.startsWith("WITH")?`WITH ${d},
${c.slice(4)}`:`WITH ${d}
${c}`;return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,backend:"clickhouse-cloud",clickhouseCloud:{sql:e,params:L(a),readerEnv:"CLICKHOUSE_SCHEDULES_READER_URL_TF"}}}buildSchemas(){return[]}buildInnerProjection(a){let b=new Set((0,n.k)(a)),c=new Set((0,n.Z)(a)),d=this.dimensions.filter(ar).filter(a=>"projectId"!==a.name).filter(a=>b.has(a.name)).map(a=>"derivationSql"in a?`${a.derivationSql} AS ${a.name}`:`${a.column??a.name} AS ${a.name}`),e=this.measures.filter(at).filter(a=>c.has(a.name)).map(a=>"derivationSql"in a?`${a.derivationSql} AS ${a.name}`:`${a.column??a.name} AS ${a.name}`),f=[`(ownerId, projectId) IN (
      SELECT ownerId, projectId FROM metadata.project_owners_by_project_v1 FINAL
      WHERE projectId IN (
        SELECT projectId FROM metadata.project_current_ownership_v1 FINAL
        WHERE ownerId = {ownerId:String}
          AND lastAction NOT IN ('delete', 'transfer-out')
          ${"project"===a.scope.type?"AND projectId IN {projectIds:Array(String)}":""}
      )
    )`];"project"===a.scope.type&&f.push("projectId IN {projectIds:Array(String)}"),a.excludedProjectIds&&a.excludedProjectIds.length>0&&f.push("projectId NOT IN {excludeProjectIds:Array(String)}");let g=["timestamp","projectId",...d,...e];return`
SELECT
  ${g.join(",\n  ")}
FROM ${bR}
WHERE timestamp >= {startTime:DateTime64(3)}
  AND timestamp < {endTime:DateTime64(3)}
  AND ${f.join("\n  AND ")}`}},bU=new av({event:"workflowOperation",tinybirdWorkspace:am,createTinybirdDatasource:!0,tinybirdPipe:"pipe_workflow_operations_raw_v1",tinybirdPipeQuery:`
WITH
    JSONExtract(data, 'Tuple (
        ownerId String,
        projectId String,
        environment String,
        workflowRunId String,
        workflowName String,
        status String,
        stepRunId String,
        stepName String,
        deploymentId String,
        vercelId String
    )') AS data_json
SELECT
    at AS timestamp,
    getSubcolumn(data_json, 'ownerId') AS ownerId,
    getSubcolumn(data_json, 'projectId') AS projectId,
    toLowCardinality(getSubcolumn(data_json, 'environment')) AS environment,
    getSubcolumn(data_json, 'workflowRunId') AS workflowRunId,
    getSubcolumn(data_json, 'workflowName') AS workflowName,
     name AS workflowEventType,
     getSubcolumn(data_json, 'status') AS workflowStatus,
     getSubcolumn(data_json, 'stepRunId') AS stepRunId,
     getSubcolumn(data_json, 'stepName') AS workflowStepName,
     getSubcolumn(data_json, 'deploymentId') AS deploymentId,
     splitByString('::', getSubcolumn(data_json, 'vercelId'))[-1] AS requestId
FROM Vercel_Shared.hfi_usage_facts_v2
WHERE
    name IN (
        'WORKFLOW_REQUEST',
        'WORKFLOW_RESPONSE',
        'WORKFLOW_STEP_REQUEST',
        'WORKFLOW_STEP_RESPONSE'
    )
`,tinybirdDatasource:"workflow_operations_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMMDD(timestamp)",tinybirdDatasourceSortingKey:"ownerId, workflowEventType, toStartOfHour(timestamp), workflowRunId",tinybirdEndpoint:"ep_workflow_operations_raw_v1",tinybirdReadTokens:an,determineScopeBy:"project",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},{name:"environment",storageType:"LowCardinality(String)"},{name:"workflowRunId",storageType:"String"},{name:"workflowName",storageType:"String"},{name:"workflowEventType",storageType:"LowCardinality(String)"},{name:"workflowStatus",storageType:"LowCardinality(String)"},{name:"stepRunId",storageType:"String"},{name:"workflowStepName",storageType:"String"},{name:"deploymentId",storageType:"String"},{name:"requestId",storageType:"String"}],measures:[{name:"runs",derivationSql:"CASE WHEN workflowEventType = 'WORKFLOW_REQUEST' THEN 1 ELSE NULL END"},{name:"runCompleted",derivationSql:"CASE WHEN workflowEventType = 'WORKFLOW_RESPONSE' AND workflowStatus = 'success' THEN 1 ELSE NULL END"},{name:"runFailed",derivationSql:"CASE WHEN workflowEventType = 'WORKFLOW_RESPONSE' AND workflowStatus = 'error' THEN 1 ELSE NULL END"},{name:"runCancelled",derivationSql:"CASE WHEN workflowEventType = 'WORKFLOW_RESPONSE' AND workflowStatus = 'cancelled' THEN 1 ELSE NULL END"},{name:"steps",derivationSql:"CASE WHEN workflowEventType = 'WORKFLOW_STEP_REQUEST' THEN 1 ELSE NULL END"},{name:"stepCompleted",derivationSql:"CASE WHEN workflowEventType = 'WORKFLOW_STEP_RESPONSE' THEN 1 ELSE NULL END"},{name:"stepFailed",derivationSql:"CASE WHEN workflowEventType = 'WORKFLOW_STEP_RESPONSE' AND workflowStatus = 'error' THEN 1 ELSE NULL END"},{name:"stepCancelled",derivationSql:"CASE WHEN workflowEventType = 'WORKFLOW_STEP_RESPONSE' AND workflowStatus = 'cancelled' THEN 1 ELSE NULL END"}],retention:{days:182},sharedWith:["Vercel_Datadog","Vercel_S3_Export","Vercel_Workflow"]}),bV="workflow_observability.workflow_operations_raw_v2",bW={days:182},bX=new class extends av{constructor(){super({event:"workflowOperation",tinybirdWorkspace:am,createTinybirdDatasource:!1,tinybirdDatasource:bV,tinybirdEndpoint:"workflow_operations_raw_v2_clickhouse",tinybirdReadTokens:an,determineScopeBy:"project",dimensions:[{name:"projectId",storageType:"String"},{name:"environment",storageType:"LowCardinality(String)"},{name:"workflowRunId",storageType:"String"},{name:"workflowName",storageType:"String"},{name:"workflowStepName",storageType:"String"},{name:"workflowEventType",column:"workflowEventType",storageType:"LowCardinality(String)"},{name:"deploymentId",storageType:"String"},{name:"requestId",storageType:"String"},{name:"region",storageType:"LowCardinality(String)"},{name:"specVersion",storageType:"LowCardinality(String)"}],measures:[N("runs","eventType = 'run_created'"),N("runStarted","eventType = 'run_started'"),N("runCompleted","eventType = 'run_completed'"),N("runFailed","eventType = 'run_failed'"),N("runCancelled","eventType = 'run_cancelled'"),N("steps","eventType = 'step_created'"),N("stepStarted","eventType = 'step_started'"),N("stepCompleted","eventType = 'step_completed'"),N("stepFailed","eventType = 'step_failed'"),N("stepRetrying","eventType = 'step_retrying'"),N("hooksCreated","eventType = 'hook_created'"),N("hooksReceived","eventType = 'hook_received'"),N("hooksDisposed","eventType = 'hook_disposed'"),N("hooksConflict","eventType = 'hook_conflict'"),N("waitsCreated","eventType = 'wait_created'"),N("waitsCompleted","eventType = 'wait_completed'")],retention:bW})}canServe(a){return!!a.queryContext?.useClickhouseWorkflowOperations&&super.canServe(a)}buildQuery(a){let b=this.buildInnerProjection(a),c=X(a).trim(),d=`_ AS (
${b}
)`,e=c.startsWith("WITH")?`WITH ${d},
${c.slice(4)}`:`WITH ${d}
${c}`;return{tinybirdWorkspace:this.tinybirdWorkspace,tinybirdEndpoint:this.tinybirdEndpoint,backend:"clickhouse-cloud",clickhouseCloud:{sql:e,params:L(a),readerEnv:"CLICKHOUSE_WORKFLOW_READER_URL_TF"}}}buildSchemas(){return[]}buildInnerProjection(a){let b=new Set((0,n.k)(a)),c=new Set((0,n.Z)(a)),d=this.dimensions.filter(ar).filter(a=>"projectId"!==a.name).filter(a=>b.has(a.name)).map(a=>"derivationSql"in a?`${a.derivationSql} AS ${a.name}`:`${a.column??a.name} AS ${a.name}`),e=this.measures.filter(at).filter(a=>c.has(a.name)).map(a=>"derivationSql"in a?`${a.derivationSql} AS ${a.name}`:`${a.column??a.name} AS ${a.name}`);if(0===e.length)throw Error("workflow_operations_raw_v2 inner projection requires at least one measure");let f=["ownerId = {ownerId:String}"];"project"===a.scope.type&&f.push("projectId IN {projectIds:Array(String)}"),a.excludedProjectIds&&a.excludedProjectIds.length>0&&f.push("projectId NOT IN {excludeProjectIds:Array(String)}");let g=["timestamp","projectId",...d,...e];return`
SELECT
  ${g.join(",\n  ")}
FROM ${bV}
WHERE timestamp >= {startTime:DateTime64(3)}
  AND timestamp < {endTime:DateTime64(3)}
  AND ${f.join("\n  AND ")}`}},bY=function(a){let{dimensions:b,retention:c,granularity:d,specialName:e,dataStart:f,extraCanServe:h}=a,i=e||`by_${b.map(g.w).join("_")}`;return new W({event:"serverlessFunctionInvocation",isVirtualDatasource:!0,dataFilterSql:"cause = 'function'",datasourceColumnNames:{},tinybirdMaterialization:"function_execution_overall_15m_v1",tinybirdEndpoint:`ep_serverless_function_invocation_${i}_${(0,n.L)(d)}_v2`,tinybirdWorkspace:am,tinybirdReadTokens:an,dimensions:b,renameColumnNames:{route:"replaceRegexpAll(route, '^//+', '/')"},measurements:[{name:"count"},{name:"fotInBytes"},{name:"fotOutBytes"},{name:"functionDurationMs",aliasOf:"billedDurationMs"},{name:"peakMemoryMb"},{name:"provisionedMemoryMb"},{name:"ttfbMs"},{name:"concurrencyThrottleMs",aliasOf:"cpuThrottleMs"}],aggregations:["sum","persecond","percent","min","max","avg","p50","p75","p90","p95","p99","stddev"],retention:c,granularity:d,dataStart:f,extraCanServe:h,includeP50InDatasource:!1})}({dimensions:["environment","route","errorCode","runtime","pathType","httpStatus","functionRegion","requestMethod","functionStartType","requestHostname","deploymentId"],retention:{days:92},granularity:{minutes:15},specialName:"overall",dataStart:new Date("2024-07-13 00:00:00 UTC")}),bZ=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_pr_commit_review_v1",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          ownerId String,
          agentVersion String,
          commitSha String,
          conclusion String,
          pullNumber String,
          repoName String,
          repoOwner String,
          reviewId String,
          reviewStatus String,
          cost String,
          tokenCost String,
          numComments Int64,
          numFilesRead Int64,
          reviewTimeSeconds Float64,
          timeWorked Float64
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,

      -- Dimensions
      getSubcolumn(data_json, 'agentVersion') :: LowCardinality(String) as agentVersion,
      getSubcolumn(data_json, 'commitSha') as commitSha,
      getSubcolumn(data_json, 'conclusion') :: LowCardinality(String) as reviewConclusion,
      getSubcolumn(data_json, 'pullNumber') as pullRequestNumber,
      getSubcolumn(data_json, 'repoName') as repositoryName,
      getSubcolumn(data_json, 'repoOwner') as repositoryOwner,
      getSubcolumn(data_json, 'reviewId') as reviewId,
      getSubcolumn(data_json, 'reviewStatus') :: LowCardinality(String) as reviewStatus,

      -- Measures
      getSubcolumn(data_json, 'cost') :: Decimal(38, 10) as cost,
      getSubcolumn(data_json, 'tokenCost') :: Decimal(38, 10) as tokenCost,
      getSubcolumn(data_json, 'numComments') :: Int64 as reviewComments,
      getSubcolumn(data_json, 'numFilesRead') :: Int64 as filesRead,
      getSubcolumn(data_json, 'reviewTimeSeconds') :: Float32 as reviewTimeSeconds,
      getSubcolumn(data_json, 'timeWorked') :: Float32 as timeWorkedSeconds
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'PR_COMMIT_REVIEWED'`,tinybirdDatasource:"pr_commit_review_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"ownerId, repositoryOwner, repositoryName, toStartOfHour(timestamp)",tinybirdEndpoint:"ep_pr_commit_review_raw_v1",tinybirdReadTokens:an,event:"prReview",determineScopeBy:"owner",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{queryable:!1,column:"agentVersion",storageType:"LowCardinality(String)"},{name:"commitSha",storageType:"String"},{name:"reviewConclusion",storageType:"LowCardinality(String)"},{name:"pullRequestNumber",storageType:"String"},{name:"repositoryName",storageType:"String"},{name:"repositoryOwner",storageType:"String"},{queryable:!1,column:"reviewId",storageType:"String"},{name:"reviewStatus",storageType:"LowCardinality(String)"}],measures:[{name:"cost",storageType:"Decimal(38, 10)"},{name:"tokenCost",storageType:"Decimal(38, 10)"},{name:"reviewComments",storageType:"Int64"},{name:"filesRead",storageType:"Int64"},{name:"reviewTimeSeconds",storageType:"Float32"},{name:"timeWorkedSeconds",storageType:"Float32"}],retention:"forever",sharedWith:["Vercel_S3_Export"]}),b$=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_pr_review_feedback_v1",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          ownerId String,
          agentVersion String,
          pullNumber String,
          pullState String,
          repoName String,
          repoOwner String,
          reviewId String,
          feedbackAcceptedCount Int64,
          feedbackIgnoredCount Int64,
          negativeCount Int64,
          negativeReactionCount Int64,
          negativeReplyCount Int64,
          neutralCount Int64,
          positiveCount Int64,
          positiveReactionCount Int64,
          positiveReplyCount Int64,
          suggestionAcceptedCount Int64,
          suggestionIgnoredCount Int64,
          suggestionAppliedCount Int64,
          fixAppliedCount Int64,
          issueResolvedCount Int64,
          issueResolvedDifferentlyCount Int64,
          totalComments Int64
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,

      -- Dimensions
      getSubcolumn(data_json, 'agentVersion') :: LowCardinality(String) as agentVersion,
      getSubcolumn(data_json, 'pullNumber') as pullRequestNumber,
      getSubcolumn(data_json, 'pullState') :: LowCardinality(String) as pullRequestState,
      getSubcolumn(data_json, 'repoName') as repositoryName,
      getSubcolumn(data_json, 'repoOwner') as repositoryOwner,
      getSubcolumn(data_json, 'reviewId') as reviewId,

      -- Measures
      getSubcolumn(data_json, 'feedbackAcceptedCount') :: Int64 as feedbackAcceptedCount,
      getSubcolumn(data_json, 'feedbackIgnoredCount') :: Int64 as feedbackIgnoredCount,
      getSubcolumn(data_json, 'negativeCount') :: Int64 as badReviewComments,
      getSubcolumn(data_json, 'negativeReactionCount') :: Int64 as negativeReviewCommentReactions,
      getSubcolumn(data_json, 'negativeReplyCount') :: Int64 as negativeReviewCommentReplyThreads,
      getSubcolumn(data_json, 'neutralCount') :: Int64 as neutralReviewComments,
      getSubcolumn(data_json, 'positiveCount') :: Int64 as goodReviewComments,
      getSubcolumn(data_json, 'positiveReactionCount') :: Int64 as positiveReviewCommentReactions,
      getSubcolumn(data_json, 'positiveReplyCount') :: Int64 as positiveReviewCommentReplyThreads,
      getSubcolumn(data_json, 'suggestionAcceptedCount') :: Int64 as suggestionAcceptedCount,
      getSubcolumn(data_json, 'suggestionIgnoredCount') :: Int64 as suggestionIgnoredCount,
      getSubcolumn(data_json, 'suggestionAppliedCount') :: Int64 as suggestionAppliedCount,
      getSubcolumn(data_json, 'fixAppliedCount') :: Int64 as fixAppliedCount,
      getSubcolumn(data_json, 'issueResolvedCount') :: Int64 as issueResolvedCount,
      getSubcolumn(data_json, 'issueResolvedDifferentlyCount') :: Int64 as issueResolvedDifferentlyCount,
      getSubcolumn(data_json, 'totalComments') :: Int64 as totalReviewComments
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'PR_REVIEW_FEEDBACK_RECEIVED'`,tinybirdDatasource:"pr_review_feedback_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"ownerId, repositoryOwner, repositoryName, toStartOfHour(timestamp)",tinybirdEndpoint:"ep_pr_review_feedback_raw_v1",tinybirdReadTokens:an,event:"reviewedPrComplete",determineScopeBy:"owner",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{queryable:!1,column:"agentVersion",storageType:"LowCardinality(String)"},{name:"pullRequestNumber",storageType:"String"},{name:"pullRequestState",storageType:"LowCardinality(String)"},{name:"repositoryName",storageType:"String"},{name:"repositoryOwner",storageType:"String"},{queryable:!1,column:"reviewId",storageType:"String"}],measures:[{name:"feedbackAcceptedCount",storageType:"Int64"},{name:"feedbackIgnoredCount",storageType:"Int64"},{name:"badReviewComments",storageType:"Int64"},{name:"negativeReviewCommentReactions",storageType:"Int64"},{name:"negativeReviewCommentReplyThreads",storageType:"Int64"},{name:"neutralReviewComments",storageType:"Int64"},{name:"goodReviewComments",storageType:"Int64"},{name:"positiveReviewCommentReactions",storageType:"Int64"},{name:"positiveReviewCommentReplyThreads",storageType:"Int64"},{name:"suggestionAcceptedCount",storageType:"Int64"},{name:"suggestionIgnoredCount",storageType:"Int64"},{name:"suggestionAppliedCount",storageType:"Int64"},{name:"fixAppliedCount",storageType:"Int64"},{name:"issueResolvedCount",storageType:"Int64"},{name:"issueResolvedDifferentlyCount",storageType:"Int64"},{name:"totalReviewComments",storageType:"Int64"}],retention:"forever",sharedWith:["Vercel_S3_Export"]}),b_=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_pr_commit_model_usage_v1",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          ownerId String,
          agentVersion String,
          commitSha String,
          model String,
          pullNumber String,
          repoName String,
          repoOwner String,
          reviewId String,
          cacheCreationInputTokens Int64,
          cachedInputTokens Int64,
          inputTokens Int64,
          outputTokens Int64,
          tokenCost String
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,

      -- Dimensions
      getSubcolumn(data_json, 'agentVersion') :: LowCardinality(String) as agentVersion,
      getSubcolumn(data_json, 'commitSha') as commitSha,
      getSubcolumn(data_json, 'model') :: LowCardinality(String) as aiModel,
      getSubcolumn(data_json, 'pullNumber') as pullRequestNumber,
      getSubcolumn(data_json, 'repoName') as repositoryName,
      getSubcolumn(data_json, 'repoOwner') as repositoryOwner,
      getSubcolumn(data_json, 'reviewId') as reviewId,

      -- Measures
      getSubcolumn(data_json, 'cacheCreationInputTokens') :: Int64 as cacheCreationInputTokens,
      getSubcolumn(data_json, 'cachedInputTokens') :: Int64 as cachedInputTokens,
      getSubcolumn(data_json, 'inputTokens') :: Int64 as inputTokens,
      getSubcolumn(data_json, 'outputTokens') :: Int64 as outputTokens,
      getSubcolumn(data_json, 'tokenCost') :: Decimal(38, 10) as tokenCost
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'PR_COMMIT_REVIEWED_MODEL_USAGE'`,tinybirdDatasource:"pr_commit_model_usage_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"ownerId, repositoryOwner, repositoryName, toStartOfHour(timestamp)",tinybirdEndpoint:"ep_pr_commit_model_usage_raw_v1",tinybirdReadTokens:an,event:"prReviewModelUsage",determineScopeBy:"owner",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{queryable:!1,column:"agentVersion",storageType:"LowCardinality(String)"},{name:"commitSha",storageType:"String"},{name:"aiModel",storageType:"LowCardinality(String)"},{name:"pullRequestNumber",storageType:"String"},{name:"repositoryName",storageType:"String"},{name:"repositoryOwner",storageType:"String"},{queryable:!1,column:"reviewId",storageType:"String"}],measures:[{name:"cacheCreationInputTokens",storageType:"Int64"},{name:"cachedInputTokens",storageType:"Int64"},{name:"inputTokens",storageType:"Int64"},{name:"outputTokens",storageType:"Int64"},{name:"tokenCost",storageType:"Decimal(38, 10)"}],retention:"forever",sharedWith:["Vercel_S3_Export"]}),b0=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_ufp_privatelink_data_transfer_v1",tinybirdPipeQuery:`
  WITH
      JSONExtract(data, 'Tuple (
          ownerId String,
          projectId String,
          envId String,
          billableRegion String,
          direction String,
          networkTenancy String,
          trafficSource String,
          networkId String,
          endpointId String,
          dnsName String,
          ipAddress String,
          bytes Nullable(Int64)
      )') AS data_json
  SELECT
      at as timestamp,
      getSubcolumn(data_json, 'ownerId') as ownerId,

      -- Dimensions
      getSubcolumn(data_json, 'projectId') as projectId,
      getSubcolumn(data_json, 'envId') as environmentId,
      getSubcolumn(data_json, 'billableRegion') :: LowCardinality(String) as billableRegion,
      getSubcolumn(data_json, 'direction') :: LowCardinality(String) as direction,
      getSubcolumn(data_json, 'networkTenancy') :: LowCardinality(String) as networkTenancy,
      getSubcolumn(data_json, 'trafficSource') :: LowCardinality(String) as trafficSource,
      getSubcolumn(data_json, 'networkId') as networkId,
      getSubcolumn(data_json, 'endpointId') as privatelinkEndpointId,
      getSubcolumn(data_json, 'dnsName') as privatelinkDnsName,
      getSubcolumn(data_json, 'ipAddress') as privatelinkIpAddress,

      -- Measures
      -- Emit the negative sentinel (-1) when 'bytes' is absent so the query
      -- engine's ">= 0" present-value filter skips it during aggregation,
      -- rather than counting a missing value as a real 0 and skewing
      -- avg/percentiles. A genuine 0-byte transfer stays 0 (present).
      if(isNotNull(getSubcolumn(data_json, 'bytes')), assumeNotNull(getSubcolumn(data_json, 'bytes')), -1) :: Int64 as privatelinkTransferBytes
  FROM Vercel_Shared.hfi_usage_facts_v2
  WHERE name = 'PRIVATELINK_DATA_TRANSFER'`,tinybirdDatasource:"privatelink_data_transfer_raw_v1",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"ownerId, projectId, toStartOfHour(timestamp)",tinybirdEndpoint:"ep_privatelink_data_transfer_raw_v1",tinybirdReadTokens:an,event:"privatelinkDataTransfer",determineScopeBy:"project",dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},{name:"environmentId",storageType:"String"},{name:"billableRegion",storageType:"LowCardinality(String)"},{name:"direction",storageType:"LowCardinality(String)"},{name:"networkTenancy",storageType:"LowCardinality(String)"},{name:"trafficSource",storageType:"LowCardinality(String)"},{name:"networkId",storageType:"String"},{name:"privatelinkEndpointId",storageType:"String"},{name:"privatelinkDnsName",storageType:"String"},{name:"privatelinkIpAddress",storageType:"String"}],measures:[{name:"privatelinkTransferBytes",storageType:"Int64"}],retention:{days:92}}),b1=new av({tinybirdWorkspace:am,tinybirdPipe:"pipe_flag_evaluations_raw",tinybirdPipeQuery:`
    WITH
        JSONExtract(data, 'Tuple (
            periodStartedAt Int64,
            ownerId String,
            projectId String,
            environment String,
            reportingProjectId String,
            flagKey String,
            variant String,
            reason String,
            clientName String,
            sdkKeyId String,
            sdkKeyEnvironment String,
            revision String,
            evaluationCount Int64
        )') AS data_json
    SELECT
        toDateTime(fromUnixTimestamp64Milli(getSubcolumn(data_json, 'periodStartedAt'))) as timestamp,
        getSubcolumn(data_json, 'ownerId') as ownerId,
        getSubcolumn(data_json, 'projectId') as projectId,
        getSubcolumn(data_json, 'environment') as environment,
        getSubcolumn(data_json, 'reportingProjectId') as reportingProjectId,
        getSubcolumn(data_json, 'flagKey') as flagKey,
        getSubcolumn(data_json, 'variant') as flagVariant,
        getSubcolumn(data_json, 'reason') as flagEvaluationReason,
        getSubcolumn(data_json, 'clientName') as flagClientName,
        getSubcolumn(data_json, 'sdkKeyId') as sdkKeyId,
        getSubcolumn(data_json, 'sdkKeyEnvironment') as sdkKeyEnvironment,
        -- The fact stores the revision as a string; -1 marks evaluations without one
        ifNull(toInt64OrNull(getSubcolumn(data_json, 'revision')), -1) :: Int64 as flagRevision,

        -- Measures
        getSubcolumn(data_json, 'evaluationCount') :: Int64 as flagEvaluations
    FROM Vercel_Shared.hfi_usage_facts_v2
    WHERE name = 'FLAG_EVALUATION'
  `,tinybirdDatasource:"flag_evaluations_raw",tinybirdDatasourcePartitionKey:"toYYYYMM(timestamp)",tinybirdDatasourceSortingKey:"ownerId, projectId, toStartOfHour(timestamp), flagKey",tinybirdEndpoint:"ep_flag_evaluations_raw",tinybirdReadTokens:an,event:"flagEvaluation",retention:{days:180},dimensions:[{queryable:!1,column:"ownerId",storageType:"String"},{name:"projectId",storageType:"String"},{name:"projectName",joinOnColumn:"projectId",table:a=>(0,o.x)(a)},{name:"environment",storageType:"LowCardinality(String)"},{name:"reportingProjectId",storageType:"String"},{name:"reportingProjectName",joinOnColumn:"reportingProjectId",table:a=>(0,o.K)(a)},{name:"flagKey",storageType:"String"},{name:"flagVariant",storageType:"String"},{name:"flagEvaluationReason",storageType:"LowCardinality(String)"},{name:"flagClientName",storageType:"String"},{name:"sdkKeyId",storageType:"String"},{name:"sdkKeyEnvironment",storageType:"LowCardinality(String)"},{name:"datafileRevision",deprecatedNames:["flagRevision"],column:"flagRevision",storageType:"Int64",defaultValue:-1}],measures:[{name:"flagEvaluations",storageType:"Int64"}]}),b2=new Date("2025-06-04 00:00:00 UTC"),b3=new aj({tinybirdWorkspace:am,tinybirdMaterialization:"outgoing_requests",tinybirdMaterializationVersion:2,tinybirdEndpoint:"ep_outgoing_requests_v3",tinybirdReadTokens:an,event:"outgoingRequest",retention:{days:36}}),b4=function(a){let{dimensions:b,retention:c,granularity:d,specialName:e,dataStart:f,extraCanServe:h}=a,i=e||`by_${b.filter(a=>"environment"!==a).map(g.w).join("_")}`;return new W({tinybirdDatasource:"outgoing_requests",tinybirdMaterialization:`outgoing_requests_${i}_${(0,n.L)(d)}_v1`,tinybirdPipe:`pipe_outgoing_requests_${i}_${(0,n.L)(d)}_v1`,tinybirdEndpoint:`ep_outgoing_requests_${i}_${(0,n.L)(d)}_v2`,tinybirdWorkspace:am,tinybirdReadTokens:an,event:"outgoingRequest",renameColumnNames:{errorCode:"reason",requestMethod:"if(fetchType = 'cache-set', 'GET', requestMethod)"},dimensions:b,measurements:[{name:"dnsDurationMs"},{name:"netDurationMs"},{name:"tlsDurationMs"},{name:"requestDurationMs"},{name:"count"},{name:"transferBytes",derivation:"if(request_transfer_bytes < 0, 0, request_transfer_bytes) + if(response_transfer_bytes < 0, 0, response_transfer_bytes)",ifCondition:"request_transfer_bytes >= 0 OR response_transfer_bytes >= 0"}],aggregations:["sum","persecond","percent","min","max","avg","p50","p75","p90","p95","p99"],retention:c,granularity:d,dataStart:f,extraCanServe:h,datasourceColumnNames:{projectId:"project_id",requestHostname:"request_hostname",environment:"environment",requestDurationMs:"duration_ms",dnsDurationMs:"dns_duration_ms",netDurationMs:"net_duration_ms",tlsDurationMs:"tls_duration_ms",edgeType:"edge_type",functionRegion:"function_region",httpStatus:"http_status",requestMethod:"request_method",requestPath:"request_path",originRoute:"origin_route",fetchType:"fetch_type"},includeP50InDatasource:!1})}({dimensions:["environment","fetchType","requestHostname","requestPath","originRoute","requestMethod","httpStatus","edgeType","source","functionRegion","reason"],specialName:"overall",retention:{days:92},granularity:{minutes:15},dataStart:new Date("2025-04-28 09:15:00 UTC")}),b5=new ag({tinybirdWorkspace:am,tinybirdPipePrefix:"pipe_proxy_response_raw",tinybirdPipeVersion:1,tinybirdMaterialization:"proxy_response_raw",tinybirdMaterializationVersion:1,tinybirdEndpoint:"ep_incoming_requests_raw_v3",tinybirdReadTokens:an,event:"incomingRequest",retention:{days:64},sharedWith:["Vercel_Datadog","Vercel_Firewall_Playground","Vercel_Shared"]}),b6=new ak({tinybirdWorkspace:am,tinybirdPipePrefix:"mv_lambda_response",tinybirdPipeVersion:1,tinybirdMaterialization:"lambda_responses",tinybirdMaterializationVersion:2,tinybirdEndpoint:"ep_serverless_function_invocations_raw_v2",tinybirdReadTokens:an,event:"serverlessFunctionInvocation",retention:{days:92}}),b7=new ab({tinybirdWorkspace:am,tinybirdPipe:"pipe_edge_function_invocation_edge_worker",tinybirdMaterialization:"edge_function_invocations_raw_v1",tinybirdEndpoint:"ep_edge_function_invocations_invocations_raw_v1",tinybirdReadTokens:an,event:"edgeFunctionInvocation",retention:{days:92},sharedWith:["Vercel_Datadog"]}),b8=new ac({tinybirdWorkspace:am,tinybirdPipe:"pipe_edge_middleware_invocation_edge_worker",tinybirdMaterialization:"edge_middleware_invocations_raw_v1",tinybirdEndpoint:"ep_edge_middleware_invocations_invocations_raw_v1",tinybirdReadTokens:an,event:"edgeMiddlewareInvocation",retention:{days:92},sharedWith:["Vercel_Datadog"]}),b9=new ad({tinybirdWorkspace:am,tinybirdPipe:"mv_middleware_invocation",tinybirdMaterialization:"middleware_invocations_raw_v1",tinybirdEndpoint:"ep_middleware_invocations_raw_v2",tinybirdReadTokens:an,event:"middlewareInvocation",retention:{days:92}}),ca=new ai({tinybirdWorkspace:am,tinybirdDatasource:"proxy_response_raw",tinybirdEndpoint:"ep_isr_operation_raw",tinybirdReadTokens:an,event:"isrOperation",retention:{days:64}}),cb=new ay({tinybirdWorkspace:am,tinybirdEndpoint:"ep_image_transformations_raw_v3_tags",tinybirdReadTokens:an,retention:{days:92}});function cc(a){let{dimensions:b,retention:c,granularity:d,specialName:e,virtualDatasource:f,dataStart:h,extraCanServe:i}=a,j=e||`by_${b.filter(a=>"environment"!==a).map(g.w).join("_")}`;return new W({tinybirdDatasource:"proxy_response_raw",datasourceColumnNames:{asnName:"asn",asnId:"asn_id",botCategory:"bot_category",botName:"bot_name",botVerified:"bot_verified",clientJa4Digest:"ja4_digest",projectId:"project_id",cacheResult:"cache",clientIpCountry:"client_ip_country",deploymentId:"deployment_id",edgeNetworkRegion:"edge_region",httpStatus:"http_status",pathType:"path_type",pathTypeVariant:"path_type_variant",requestHostname:"request_hostname",route:"route",requestPath:"request_path",clientUserAgent:"client_user_agent",clientIp:"client_ip",requestDurationMs:"duration_ms",requestMethod:"request_method",fdtInBytes:"fdt_in_bytes",fdtOutBytes:"fdt_out_bytes",isrReadUnits:"vdc_read_units",isrWriteUnits:"vdc_write_units"},tinybirdMaterialization:f??`proxy_response_${j}_${(0,n.L)(d)}_v1`,tinybirdPipe:f?void 0:`pipe_proxy_response_${j}_${(0,n.L)(d)}_v1`,tinybirdEndpoint:`ep_incoming_request2_${j}_${(0,n.L)(d)}_v1`,tinybirdWorkspace:am,tinybirdReadTokens:an,isVirtualDatasource:!!f,dataFilterSql:f?void 0:"path_type != 'background_func'",event:"incomingRequest",dimensions:b,measurements:[{name:"count"},{name:"requestBytes",aliasOf:"fdtInBytes"},{name:"responseBodyBytes",aliasOf:"fdtOutBytes"},{name:"totalBandwidthBytes",aliasOf:"fdtTotalBytes"},{name:"fdtInBytes"},{name:"fdtOutBytes"},{name:"fdtTotalBytes",derivation:"if (fdt_in_bytes < 0, 0, fdt_in_bytes) + if (fdt_out_bytes < 0, 0, fdt_out_bytes)"},{name:"requestDurationMs"},{name:"isrReadUnits",columnPrefix:"vdcReadUnits",derivation:"vdc_read_units"},{name:"isrWriteUnits",columnPrefix:"vdcWriteUnits",derivation:"vdc_write_units"}],aggregations:["sum","persecond","percent","min","max","avg","p50","p75","p90","p95","p99","stddev"],retention:c,granularity:d,dataStart:h,extraCanServe:i,includeP50InDatasource:!1})}function cd(){for(var a=arguments.length,b=Array(a),c=0;c<a;c++)b[c]=arguments[c];return a=>b.every(b=>b(a))}function ce(a,b){return c=>!(k(c.startTime,b)&&(0,n.Z)(c).includes(a))}function cf(a,b){return c=>{let d=Object.values(c.rollups).map(a=>a.aggregation);return!(k(c.startTime,b)&&d.includes(a))}}var cg=cc({dimensions:["environment","edgeNetworkRegion"],retention:{days:92},granularity:{hours:1},virtualDatasource:"proxy_response_http_status_hostname_cache_region_5m_v1",dataStart:new Date("2024-09-24 00:00:00 UTC"),extraCanServe:cd(cf("stddev",b2))}),ch=cc({dimensions:["environment","cacheResult","httpStatus","requestHostname","route"],retention:{days:92},granularity:{hours:1},specialName:"by_route",dataStart:new Date("2025-02-24 12:00:00 UTC"),extraCanServe:cd(cf("stddev",b2))}),ci=cc({dimensions:["environment","cacheResult","httpStatus","edgeNetworkRegion","requestHostname"],retention:{days:92},granularity:{minutes:5},specialName:"http_status_hostname_cache_region",dataStart:new Date("2025-02-26 13:00:00 UTC"),extraCanServe:cd(cf("stddev",b2))}),cj=cc({dimensions:["environment","cacheResult","requestMethod","httpStatus","asnId","asnName","clientJa4Digest","clientIp","clientIpCountry","clientUserAgent","botCategory","botName","botVerified","pathType","pathTypeVariant","requestHostname","deploymentId"],retention:{days:92},granularity:{minutes:15},specialName:"client_dimensions",dataStart:new Date("2025-09-09 14:30:00 UTC"),extraCanServe:cd(cf("stddev",b2))}),ck=cc({dimensions:["requestHostname","route"],retention:{days:92},granularity:{hours:1},dataStart:new Date("2024-07-16 00:00:00 UTC"),extraCanServe:cd(ce("fdtTotalBytes",new Date("2024-08-16 00:00:00 UTC")),ce("totalBandwidthBytes",new Date("2024-08-16 00:00:00 UTC")),cf("stddev",b2))}),cl=cc({dimensions:["environment","requestHostname","requestPath"],retention:{days:92},granularity:{hours:1},specialName:"by_hostname_request_path",dataStart:new Date("2024-08-14 00:00:00 UTC"),extraCanServe:cd(cf("stddev",b2))}),cm=new W({tinybirdDatasource:"proxy_response_raw",datasourceColumnNames:{projectId:"project_id",route:"route",requestPath:"request_path",isrAction:"multiIf(hit_level IN ['worker', 'regional'] AND path_type IN ['prerender', 'partial_prerender'], 'ephemeralRead', isr_shield_read_bytes > 0, 'shieldRead', isr_shield_write_bytes > 0, 'write', '')",isrReadBytes:"isr_shield_read_bytes",isrWriteBytes:"isr_shield_write_bytes",isrReadUnits:"vdc_read_units",isrWriteUnits:"vdc_write_units"},tinybirdMaterialization:"proxy_response_isr_by_route_1h_v2",tinybirdPipe:"pipe_proxy_response_isr_by_route_1h_v2",tinybirdEndpoint:"ep_isr_operation_by_route_1h_v2",tinybirdWorkspace:am,tinybirdReadTokens:an,dataFilterSql:"path_type in ('prerender', 'partial_prerender', 'background_func') and (path_type_variant != 'imgopt_shield_write')",event:"isrOperation",dimensions:["environment","route","isrAction"],measurements:[{name:"count"},{name:"isrReadBytes"},{name:"isrWriteBytes"},{name:"isrReadUnits"},{name:"isrWriteUnits"}],aggregations:["sum","min","max","unique"],uniqueDimensions:[{dimension:"requestPath",columnName:"requestPathUniq",storageType:"String"}],retention:{days:92},granularity:{hours:1},dataStart:new Date("2026-07-09 12:00:00 UTC")}),cn=new W({tinybirdDatasource:"proxy_response_raw",datasourceColumnNames:{projectId:"project_id",route:"route",cacheResult:"cache",pathType:"path_type",pathTypeVariant:"path_type_variant"},tinybirdMaterialization:"proxy_response_route_path_type_1h_v2",tinybirdPipe:"pipe_proxy_response_route_path_type_1h_v2",tinybirdEndpoint:"ep_incoming_request2_route_path_type_1h_v2",tinybirdWorkspace:am,tinybirdReadTokens:an,dataFilterSql:"path_type != 'background_func'",event:"incomingRequest",dimensions:["environment","route","cacheResult","pathType","pathTypeVariant"],measurements:[{name:"count"}],aggregations:["sum","persecond","percent"],retention:{days:92},granularity:{hours:1},dataStart:new Date("2026-07-09 12:00:00 UTC"),includeP50InDatasource:!0}),co=new af({tinybirdEndpoint:"ep_firewall_blocked_connections_v5",tinybirdWorkspace:am,tinybirdReadTokens:an,event:"blockedConnection",dimensions:["projectId","projectName","wafAction","wafRuleId","asnName","asnId","requestHostname","requestPath","route","edgeNetworkRegion","clientIp","clientIpCountry","clientUserAgent"],measurements:["count"],aggregations:["sum","persecond","percent"],retention:{days:92},granularity:{seconds:10},includeDefaultTraffic:!1}),cp=[new af({tinybirdEndpoint:"ep_firewall_actions_raw_v8",tinybirdWorkspace:am,tinybirdReadTokens:an,event:"firewallAction",dimensions:["projectId","projectName","requestHostname","clientIp","clientIpCountry","asnName","asnId","wafRuleId","wafAction","clientJa4Digest","requestPath","edgeNetworkRegion","route","clientUserAgent"],measurements:["count"],aggregations:["sum","persecond","percent"],retention:{days:90},granularity:{seconds:10}}),co,bz,new al({tinybirdWorkspace:am,tinybirdEndpoint:"ep_serverless_function_billing",tinybirdReadTokens:an,measurements:["functionDurationMs","billedDurationMs","provisionedMemoryMb","billedDurationGbhr","requestDurationGbhr"],aggregations:["sum","avg"],sharedWith:["Vercel_S3_Export"]}),cg,ck,ch,cl,cj,ci,cn,b5,bA,bI,bY,b6,cm,ca,az,aO,aP,aM,aN,bw,bx,by,bB,bH,b4,b3,b7,b9,b8,cb,aw,...aL,a9,ba,bb,bc,a8,aS,b1,bD,bE,bF,bG,bJ,bQ,bZ,b$,b_,b0,bT,bX,bU];function cq(a){let{expr:b,clause:c,canBeMeasure:d=!1,requirePredicate:f=!1,event:i,queryCase:j,allow:k}=a,l=(0,e.tryParse)(b);if(!l||"error"in l)throw new h.i(`Failed to parse ${c} '${b}': ${l?.error??"can not be empty"}`);if(f)for(let a of(0,e.findNonPredicateNodes)(l)){if((0,e.isIdentifier)(a)&&function(a){if("parts"in a&&a.parts.length>1)return!1;let b=a.identifier,c=o.$[(0,g.j)(b)]??o.w[(0,g.Y)(b)];return!!c&&!!(0,o.u)(c)&&cs.test(c.storageType.replace(/^(?:LowCardinality|Nullable)\((.*)\)$/i,"$1"))}(a))continue;let b=(0,e.serialize)(a);throw new h.i(`"${b}" in query ${c} must be a condition, for example ${b} eq 'value'`)}for(let a of(0,e.extractSubjectAsts)(l)){let b="parts"in a?a.parts[0]??"":a.identifier,e="parts"in a&&a.parts.length>1;if(!((0,n.B)(b,i,k?.dimensions)&&(!ct(b)||e)))if(d){if(!cx(b,i,k?.measures))throw new h.i(`"${b}" in query ${c} is not a supported dimension or measure for event ${(0,g.N)(i,j)}`,e?void 0:{allowedValues:[...cu(i,j,k?.dimensions),...cv(i,j,k?.measures)]})}else throw new h.i(`"${b}" in query ${c} is not a supported dimension for event ${(0,g.N)(i,j)}`,e?void 0:{allowedValues:cu(i,j,k?.dimensions)});if("parts"in a){if(a.parts.some(a=>!function(a){if(0===a.length)return!1;for(let b of a){let a=b.codePointAt(0);if(void 0===a||a<=31||127===a)return!1}return!0}(a)))throw new h.i(`"${a.identifier}" in query ${c} must use safe path segments`);let b=(0,g.j)(a.parts[0]??""),d=o.$[b],e=(0,o.u)(d)?d.storageType.toUpperCase():"";if(!(0,o.u)(d)||!e.includes("JSON")&&!e.startsWith("MAP("))throw new h.i(`"${a.parts[0]}" in query ${c} is not a JSON dimensions and does not support nested path`)}}let m=function(a,b){let[c]=(0,e.findNonStringFunctionArguments)(a,cr);if(c)return`"${(0,e.serialize)(c.argument)}" in query ${b} must be a string argument to ${c.call.function}`}(l,c);if(m)throw new h.i(m)}function cr(a){if("parts"in a&&a.parts.length>1)return"string";let b=f.v[(0,g.j)(a.identifier)];return b?b.type:(0,g.Y)(a.identifier)in f.L?"number":void 0}var cs=/^(bool|u?int\d+)$/i;function ct(a){let b=(0,g.j)(a.split("/")[0]??""),c=f.v[b];return void 0!==c&&"requiresNestedPath"in c&&!0===c.requiresNestedPath}function cu(a,b,c){return(c?c.filter(b=>f.v[b]?.events?.includes(a)):(0,i.E)(a)).map(a=>(0,g.x)(a,b)).sort()}function cv(a,b,c){return(c?c.filter(b=>f.L[b]?.events?.includes(a)):(0,i.O)(a)).map(a=>(0,g.y)(a,b)).sort()}function cw(a,b){return(f.L[a]?.aggregations??[]).includes(b)}function cx(a,b,c){let[d]=(0,n.o)((0,g.Y)(a));return void 0!==d&&(f.L[d]?.events??[]).includes(b)&&(void 0===c||c.includes(d))}function cy(a){let b=Object.keys(a);if(1!==b.length)return!1;let e=(0,c.f)(a);if(e<=(0,d.default)("1d")){if((0,d.default)("1d")%e!=0)return!1}else{let c=b[0];if("weeks"!==c&&"months"!==c&&"years"!==c||1!==a[c])return!1}return!0}a.s(["H",0,function(a,b){let c=a.case??"camel",d=b?.allowedValues,i=(0,g.d)(a.event);if(!(i in f.f)||d?.events?.includes(i)===!1){var j;throw new h.i(`Query uses invalid event ${JSON.stringify(a.event)}`,{allowedValues:(j=c,(d?.events??Object.keys(f.f)).map(a=>(0,g.N)(a,j)).sort())})}if("project"===a.scope.type&&0===a.scope.projectIds.length)throw new h.i("Project-scoped query must include at least one projectId; use an owner scope for team-wide queries");if(a.startTime>a.endTime)throw new h.i(`startTime '${a.startTime.toISOString()}' must be before endTime '${a.endTime.toISOString()}'`);if(a.filter&&a.whereSql)throw new h.i("A whereSql parameter can not be used in parallel with the filter parameter");for(let b of a.groupBy)cq({expr:b,clause:"groupBy",event:i,queryCase:c,allow:d});for(let b of(a.filter&&cq({expr:a.filter,clause:"filter",requirePredicate:!0,event:i,queryCase:c,allow:d}),Object.values(a.rollups)))if(b.filter&&cq({expr:b.filter,clause:`rollup ${b.measure} filter`,canBeMeasure:!0,requirePredicate:!0,event:i,queryCase:c,allow:d}),"unique"===b.aggregation){let a=()=>cu(i,c,d?.dimensions).map(a=>`unique/${a}`);if(void 0===b.dimensions||0===b.dimensions.length){let c=a(),d=c.find(a=>"visitorId"===(0,g.j)(a.slice(7)))??c[0];throw new h.i(`Query rollup ${b.measure}: "unique" aggregation requires a dimension: use unique/<dimension>${d?`, for example ${d}`:""}`,{allowedValues:c})}let f=b.dimensions.filter(a=>{let b=(0,e.tryParse)(a);return!!b&&!("error"in b)&&"object"==typeof b&&"parts"in b&&b.parts.length>1});if(f.length>0)throw new h.i(`Query rollup ${b.measure} has unique aggregation and does not support nested dimensions: ${JSON.stringify(f)}`);let j=b.dimensions.filter(a=>!(0,n.B)(a,i,d?.dimensions)||ct(a));if(j.length>0)throw new h.i(`Query rollup ${b.measure} has invalid dimensions: ${JSON.stringify(j)}`,{allowedValues:a()})}if(a.orderBy&&!(a.orderBy in a.rollups))throw new h.i(`orderBy '${a.orderBy}' must be a key in rollups`,{allowedValues:Object.keys(a.rollups).sort()});if(a.limitPartition&&!(a.limitPartition.derivedFromRollup in a.rollups))throw new h.i(`limitPartition.derivedFromRollup '${a.limitPartition.derivedFromRollup}' must be a key in rollups`,{allowedValues:Object.keys(a.rollups).sort()});if(void 0!==a.orderDirection&&!h.O.includes(a.orderDirection))throw new h.i(`orderDirection '${a.orderDirection}' must be one of ${h.O.join(", ")}`,{allowedValues:[...h.O]});let k=(0,n.k)(a,{normalizeCase:!1}),l=k.filter(a=>!((0,g.j)(a)in f.v));if(l.length>0)throw new h.i(`Query uses invalid dimensions ${JSON.stringify(l)}`,{allowedValues:cu(i,c,d?.dimensions)});let m=k.filter(a=>!(0,n.B)(a,i,d?.dimensions));if(m.length>0)throw new h.i(`Query uses invalid dimensions ${JSON.stringify(m)} for the event ${a.event}`,{allowedValues:cu(i,c,d?.dimensions)});if(!cy(a.granularity))throw new h.i(`Granularity '${JSON.stringify(a.granularity)}' is not valid. It must divide a day evenly or be a single week, month or year.`);if(!(0,n.a)(a.startTime,a.granularity,a.bucketTimezone))throw new h.i(`startTime '${a.startTime.toISOString()}' must be a multiple of granularity '${JSON.stringify(a.granularity)}'`);if(!(0,n.a)(a.endTime,a.granularity,a.bucketTimezone))throw new h.i(`endTime '${a.endTime.toISOString()}' must be a multiple of granularity '${JSON.stringify(a.granularity)}'`);for(let[b,e]of Object.entries(a.rollups)){if(!cx(e.measure,i,d?.measures))throw new h.i(`Query rollup uses invalid measure: ${JSON.stringify([e.measure])}`,{allowedValues:cv(i,c,d?.measures)});let a=(0,g.Y)(e.measure);if(!cw(a,e.aggregation))throw new h.i(`Invalid aggregation ${b} ${e.aggregation} for measurement ${e.measure}`,{allowedValues:function(a,b,c,d){let e=f.L[a]?.aggregations??[];if(d?.aggregations)return d.aggregations.filter(a=>{let[c,f,...g]=a.split("/");return!!e.includes(c)&&0===g.length&&(!f||(0,n.B)(f,b,d.dimensions))}).sort();let h=(function(a){let b=new Set;for(let c of cp)if(c instanceof W&&c.event===a)for(let{dimension:a}of c.uniqueDimensions)b.add(a);return[...b].sort()})(b).filter(a=>(0,n.B)(a,b,d?.dimensions)).map(a=>`unique/${(0,g.x)(a,c)}`);return e.flatMap(a=>"unique"===a?h:[a]).sort()}(a,i,c,d)})}},"X",0,cw,"r",0,cy,"u",0,cx],7410911)}]);

//# debugId=b5ece0f0-63e9-c286-81ac-8ab3c1ad1e08
//# sourceMappingURL=001_nb__6aheb.js.map