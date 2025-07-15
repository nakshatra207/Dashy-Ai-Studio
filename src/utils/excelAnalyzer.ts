import * as XLSX from 'xlsx';
import Papa from 'papaparse';

export interface ColumnInfo {
  name: string;
  type: 'number' | 'string' | 'date' | 'boolean';
  values: any[];
  uniqueValues: number;
  nullCount: number;
  min?: number;
  max?: number;
  avg?: number;
  sum?: number;
  median?: number;
  mode?: any;
  stdDev?: number;
  variance?: number;
  skewness?: number;
  kurtosis?: number;
  percentiles?: { 
    p1?: number; p5?: number; p10?: number; 
    p25: number; p50: number; p75: number; 
    p90: number; p95: number; p99?: number; 
  };
  sampleValues?: any[];
  dataQuality?: number;
  outliers?: number[];
  correlations?: { [key: string]: number };
  // Advanced statistical properties
  normalityTest?: { statistic: number; isNormal: boolean };
  coefficientOfVariation?: number;
  confidenceInterval?: { lower: number; upper: number; level: number };
  range?: number;
  interquartileRange?: number;
  robustMean?: number;
  medianAbsoluteDeviation?: number;
}

export interface DataAnalysis {
  columns: ColumnInfo[];
  rowCount: number;
  insights: string[];
  suggestedCharts: ChartSuggestion[];
  dataPreview: any[];
  fileName: string;
  statisticalSummary: StatisticalSummary;
  correlationMatrix: CorrelationMatrix;
  dataQuality: DataQualityReport;
  patterns: DataPattern[];
  recommendations: AnalysisRecommendation[];
}

export interface StatisticalSummary {
  totalRows: number;
  totalColumns: number;
  numericColumns: number;
  categoricalColumns: number;
  dateColumns: number;
  missingValues: number;
  duplicateRows: number;
  dataCompleteness: number;
  memoryUsage: string;
}

export interface CorrelationMatrix {
  matrix: number[][];
  columnNames: string[];
  strongCorrelations: Array<{
    col1: string;
    col2: string;
    correlation: number;
    strength: 'weak' | 'moderate' | 'strong' | 'very_strong';
  }>;
}

export interface DataQualityReport {
  overallScore: number;
  issues: Array<{
    type: 'missing_values' | 'outliers' | 'duplicates' | 'inconsistent_format' | 'data_type_mismatch';
    severity: 'low' | 'medium' | 'high';
    description: string;
    affectedColumns: string[];
    count: number;
  }>;
  recommendations: string[];
}

export interface DataPattern {
  type: 'trend' | 'seasonality' | 'cyclical' | 'clustering' | 'anomaly';
  description: string;
  confidence: number;
  affectedColumns: string[];
  details: any;
}

export interface AnalysisRecommendation {
  category: 'visualization' | 'data_cleaning' | 'statistical_analysis' | 'machine_learning';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  implementation: string;
}

export interface ChartSuggestion {
  type: string; // Allow any chart type - will be mapped to supported types
  title: string;
  xColumn: string;
  yColumn: string;
  description: string;
  priority: number;
  category: 'univariate' | 'bivariate' | 'multivariate' | 'timeseries' | 'correlation' | 'specialized' | 'advanced';
  config?: any;
  insights?: string[];
  statisticalTests?: string[];
}

export class ExcelAnalyzer {
  static async analyzeFile(file: File): Promise<DataAnalysis> {
    try {
      console.log('Starting comprehensive analysis of:', file.name);
      
      let data: any[] = [];
      
      if (file.name.toLowerCase().endsWith('.csv')) {
        data = await this.parseCSV(file);
      } else if (file.name.toLowerCase().match(/\.(xlsx|xls)$/)) {
        data = await this.parseExcel(file);
      } else {
        throw new Error('Unsupported file format. Please upload CSV, XLS, or XLSX files.');
      }

      if (data.length === 0) {
        throw new Error('No data found in file');
      }

      console.log('Raw data loaded:', data.length, 'rows');

      // Clean and validate data
      data = this.cleanData(data);

      if (data.length === 0) {
        throw new Error('No valid data rows found after cleaning');
      }

      console.log('Data cleaned:', data.length, 'rows remaining');

      // Comprehensive column analysis
      const columns = this.analyzeColumns(data);
      
      if (columns.length === 0) {
        throw new Error('No valid columns found in the data');
      }

      console.log('Columns analyzed:', columns.length, 'columns');

      // Enhanced statistical validation and profiling
      this.validateStatisticalAssumptions(columns);
      columns.filter(c => c.type === 'number').forEach(col => {
        this.profileDataDistribution(col);
      });

      // Advanced statistical analysis
      const statisticalSummary = this.generateStatisticalSummary(columns, data);
      const correlationMatrix = this.calculateCorrelationMatrix(columns, data);
      const dataQuality = this.assessDataQuality(columns, data);
      const patterns = this.detectDataPatterns(columns, data);
      
      // Generate insights and recommendations
      const insights = this.generateAdvancedInsights(columns, data, correlationMatrix, patterns);
      const recommendations = this.generateRecommendations(columns, data, dataQuality, patterns);
      
      // Comprehensive chart suggestions
      const suggestedCharts = this.suggestAdvancedCharts(columns, data, correlationMatrix, patterns);
      
      console.log('Analysis complete. Generated', suggestedCharts.length, 'chart suggestions');

      return {
        columns,
        rowCount: data.length,
        insights,
        suggestedCharts,
        dataPreview: data.slice(0, 100),
        fileName: file.name,
        statisticalSummary,
        correlationMatrix,
        dataQuality,
        patterns,
        recommendations
      };
    } catch (error) {
      console.error('Error analyzing file:', error);
      throw new Error(`Failed to analyze file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static parseCSV(file: File): Promise<any[]> {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false,
        complete: (results) => {
          if (results.errors.length > 0) {
            console.warn('CSV parsing warnings:', results.errors);
          }
          resolve(results.data as any[]);
        },
        error: (error) => reject(new Error(`CSV parsing error: ${error.message}`))
      });
    });
  }

  private static async parseExcel(file: File): Promise<any[]> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      
      if (workbook.SheetNames.length === 0) {
        throw new Error('No worksheets found in Excel file');
      }

      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      
      const data = XLSX.utils.sheet_to_json(worksheet, { 
        header: 1,
        defval: '',
        raw: false
      });
      
      if (data.length < 2) {
        throw new Error('File must contain at least a header row and one data row');
      }

      const headers = (data[0] as string[]).map((h, index) => {
        const header = h?.toString().trim();
        return header || `Column_${index + 1}`;
      });
      
      const rows = data.slice(1) as any[][];
      
      return rows
        .filter(row => row && row.some(cell => cell !== null && cell !== undefined && cell !== ''))
        .map(row => {
          const obj: any = {};
          headers.forEach((header, index) => {
            obj[header] = row[index] !== undefined ? row[index] : '';
          });
          return obj;
        });
    } catch (error) {
      throw new Error(`Excel parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static cleanData(data: any[]): any[] {
    return data
      .filter(row => row && typeof row === 'object')
      .map(row => {
        const cleanedRow: any = {};
        Object.keys(row).forEach(key => {
          let value = row[key];
          
          // Handle null/undefined/empty values
          if (value === null || value === undefined || 
              value === 'null' || value === 'undefined' || 
              value === 'NULL' || value === 'Null' ||
              value === 'N/A' || value === 'n/a' || value === '#N/A' ||
              value === '' || value === ' ' || value === '-') {
            value = null;
          } else if (typeof value === 'string') {
            value = value.trim();
            
            if (value !== '') {
              // Advanced number detection with comprehensive patterns
              const originalValue = value;
              
              // Remove common prefixes and suffixes
              let numericCandidate = value
                .replace(/^[$€£¥₹₽¢₵₦₹₨₩₴₪₫₡₲₯₱₨₹₴₦₵₡₲₯₨₴₦₵₡₲₯₨₴₦₵₡₲₯₨₴₦]/g, '') // Currency symbols
                .replace(/[,%\s]/g, '') // Thousands separators and spaces
                .replace(/%$/, '') // Percentage sign at end
                .replace(/^\((.+)\)$/, '-$1') // Negative numbers in parentheses
                .replace(/^-+/, '-') // Multiple minus signs
                .replace(/\.+$/, ''); // Trailing periods
              
              const numValue = parseFloat(numericCandidate);
              const isValidNumber = !isNaN(numValue) && isFinite(numValue) && 
                                   numericCandidate !== '' && 
                                   /^-?[\d,.]+(e[+-]?\d+)?$/i.test(numericCandidate);
              
              if (isValidNumber) {
                value = numValue;
              } else {
                // Enhanced date detection with comprehensive patterns
                const datePatterns = [
                  /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}$/,           // MM/DD/YYYY or DD/MM/YYYY
                  /^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}$/,             // YYYY/MM/DD
                  /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2}$/,             // MM/DD/YY
                  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,        // ISO 8601
                  /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{4}$/i,
                  /^\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}$/i,
                  /^\d{8}$/,                                      // YYYYMMDD
                  /^\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}(:\d{2})?\s*(AM|PM)?$/i
                ];
                
                const isDate = datePatterns.some(pattern => pattern.test(value));
                if (isDate) {
                  const date = new Date(value);
                  if (!isNaN(date.getTime()) && date.getFullYear() > 1900 && date.getFullYear() < 2100) {
                    value = date.toISOString().split('T')[0];
                  }
                } else {
                  // Clean string values
                  value = originalValue
                    .replace(/^\s+|\s+$/g, '') // Trim whitespace
                    .replace(/\s+/g, ' ') // Normalize internal whitespace
                    .replace(/["']/g, '') // Remove quotes
                    .replace(/[^\x20-\x7E\u00A0-\u00FF\u0100-\u017F\u0180-\u024F]/g, ''); // Remove special characters
                  
                  // Convert common variations to standard values
                  const lowerValue = value.toLowerCase();
                  if (['yes', 'y', 'true', '1', 'on', 'enabled', 'active'].includes(lowerValue)) {
                    value = 'Yes';
                  } else if (['no', 'n', 'false', '0', 'off', 'disabled', 'inactive'].includes(lowerValue)) {
                    value = 'No';
                  }
                }
              }
            } else {
              value = null;
            }
          } else if (typeof value === 'number') {
            // Validate numeric values
            if (!isNaN(value) && isFinite(value)) {
              // Round very small decimals to avoid floating point precision issues
              if (Math.abs(value) < 1e-10) {
                value = 0;
              } else if (value % 1 !== 0 && Math.abs(value) < 1e6) {
                // Round to reasonable precision for small numbers
                value = Math.round(value * 1e10) / 1e10;
              }
            } else {
              value = null;
            }
          }
          
          cleanedRow[key] = value;
        });
        return cleanedRow;
      })
      .filter(row => {
        // Keep rows that have at least one non-null value
        const nonNullValues = Object.values(row).filter(val => val !== null && val !== '');
        return nonNullValues.length > 0;
      })
      .map((row, index) => {
        // Add a unique identifier for tracking
        return { ...row, _rowId: index + 1 };
      });
  }

  private static analyzeColumns(data: any[]): ColumnInfo[] {
    if (data.length === 0) return [];
    
    const columns: ColumnInfo[] = [];
    const headers = Object.keys(data[0]);
    
    headers.forEach(header => {
      const allValues = data.map(row => row[header]);
      const values = allValues.filter(val => 
        val !== null && 
        val !== undefined && 
        val !== '' && 
        val !== 'null' && 
        val !== 'undefined'
      );
      
      const nullCount = data.length - values.length;
      
      if (values.length === 0) {
        return;
      }
      
      const columnInfo: ColumnInfo = {
        name: header,
        type: this.detectColumnType(values),
        values: values,
        uniqueValues: new Set(values.map(v => String(v).toLowerCase())).size,
        nullCount,
        sampleValues: values.slice(0, 10),
        dataQuality: ((values.length / data.length) * 100)
      };

      if (columnInfo.type === 'number') {
        const numericValues = values
          .map(v => {
            if (typeof v === 'number') return v;
            const parsed = parseFloat(String(v).replace(/[,$%€£¥]/g, ''));
            return isNaN(parsed) ? null : parsed;
          })
          .filter(v => v !== null) as number[];
          
        if (numericValues.length > 0) {
          const sorted = [...numericValues].sort((a, b) => a - b);
          const n = numericValues.length;
          
          columnInfo.min = Math.min(...numericValues);
          columnInfo.max = Math.max(...numericValues);
          columnInfo.avg = numericValues.reduce((a, b) => a + b, 0) / numericValues.length;
          columnInfo.sum = numericValues.reduce((a, b) => a + b, 0);
          columnInfo.median = n % 2 === 0 ? 
            (sorted[Math.floor(n/2) - 1] + sorted[Math.floor(n/2)]) / 2 : 
            sorted[Math.floor(n/2)];
          
          // Calculate percentiles
          columnInfo.percentiles = {
            p25: sorted[Math.floor(n * 0.25)],
            p50: columnInfo.median,
            p75: sorted[Math.floor(n * 0.75)],
            p90: sorted[Math.floor(n * 0.90)],
            p95: sorted[Math.floor(n * 0.95)]
          };
          
          // Calculate variance and standard deviation
          const variance = numericValues.reduce((sum, val) => 
            sum + Math.pow(val - columnInfo.avg!, 2), 0) / numericValues.length;
          columnInfo.variance = variance;
          columnInfo.stdDev = Math.sqrt(variance);
          
          // Calculate skewness and kurtosis
          const skewness = numericValues.reduce((sum, val) => 
            sum + Math.pow((val - columnInfo.avg!) / columnInfo.stdDev!, 3), 0) / numericValues.length;
          columnInfo.skewness = skewness;
          
          const kurtosis = numericValues.reduce((sum, val) => 
            sum + Math.pow((val - columnInfo.avg!) / columnInfo.stdDev!, 4), 0) / numericValues.length - 3;
          columnInfo.kurtosis = kurtosis;
          
          // Detect outliers using IQR method
          const q1 = columnInfo.percentiles.p25;
          const q3 = columnInfo.percentiles.p75;
          const iqr = q3 - q1;
          const lowerBound = q1 - 1.5 * iqr;
          const upperBound = q3 + 1.5 * iqr;
          columnInfo.outliers = numericValues.filter(v => v < lowerBound || v > upperBound);
          
          // Calculate mode for numeric data
          const frequency: { [key: number]: number } = {};
          numericValues.forEach(val => {
            const rounded = Math.round(val * 100) / 100; // Round to 2 decimal places
            frequency[rounded] = (frequency[rounded] || 0) + 1;
          });
          const maxFreq = Math.max(...Object.values(frequency));
          if (maxFreq > 1) {
            columnInfo.mode = Object.keys(frequency).find(key => frequency[Number(key)] === maxFreq);
          }
        }
      } else {
        // Calculate mode for non-numeric data
        const frequency: { [key: string]: number } = {};
        values.forEach(val => {
          const key = String(val).toLowerCase();
          frequency[key] = (frequency[key] || 0) + 1;
        });
        const maxFreq = Math.max(...Object.values(frequency));
        if (maxFreq > 1) {
          columnInfo.mode = Object.keys(frequency).find(key => frequency[key] === maxFreq);
        }
      }

      columns.push(columnInfo);
    });

    // Calculate correlations between numeric columns
    const numericColumns = columns.filter(c => c.type === 'number');
    numericColumns.forEach(col1 => {
      col1.correlations = {};
      numericColumns.forEach(col2 => {
        if (col1.name !== col2.name) {
          col1.correlations![col2.name] = this.calculateCorrelation(col1, col2, data);
        }
      });
    });

    return columns;
  }

  private static detectColumnType(values: any[]): 'number' | 'string' | 'date' | 'boolean' {
    if (values.length === 0) return 'string';
    
    // Enhanced number detection with better patterns
    const numericValues = values.filter(v => {
      if (typeof v === 'number' && !isNaN(v) && isFinite(v)) return true;
      if (typeof v === 'string') {
        // Remove common currency symbols, thousands separators, and percentage signs
        const cleaned = v.trim().replace(/^[$€£¥₹₽¢₵₦₹₨₩₴₪₫₡₲₯₱₨₹₴₦₵₡₲₯₨₴₦₵₡₲₯₨₴₦₵₡₲₯₨₴₦]/g, '')
                        .replace(/[,%\s]/g, '').replace(/%$/, '');
        const num = parseFloat(cleaned);
        return !isNaN(num) && isFinite(num) && cleaned !== '';
      }
      return false;
    });
    
    if (numericValues.length > values.length * 0.75) {
      return 'number';
    }
    
    // Enhanced date detection with more patterns
    const dateValues = values.filter(v => {
      if (!v) return false;
      const stringValue = String(v).trim();
      
      // Common date patterns
      const datePatterns = [
        /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4}$/,           // MM/DD/YYYY or DD/MM/YYYY
        /^\d{4}[-\/]\d{1,2}[-\/]\d{1,2}$/,             // YYYY/MM/DD
        /^\d{1,2}[-\/]\d{1,2}[-\/]\d{2}$/,             // MM/DD/YY
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,        // ISO 8601
        /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{4}$/i,  // Month DD, YYYY
        /^\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{4}$/i,     // DD Month YYYY
        /^\d{8}$/,                                      // YYYYMMDD
        /^\d{1,2}\/\d{1,2}\/\d{4}\s+\d{1,2}:\d{2}(:\d{2})?\s*(AM|PM)?$/i  // MM/DD/YYYY HH:MM:SS AM/PM
      ];
      
      const matchesPattern = datePatterns.some(pattern => pattern.test(stringValue));
      if (!matchesPattern) return false;
      
      const date = new Date(stringValue);
      return !isNaN(date.getTime()) && date.getFullYear() > 1900 && date.getFullYear() < 2100;
    });
    
    if (dateValues.length > values.length * 0.75) {
      return 'date';
    }
    
    // Enhanced boolean detection
    const booleanValues = values.filter(v => {
      if (!v) return false;
      const str = String(v).toLowerCase().trim();
      return ['true', 'false', 'yes', 'no', '1', '0', 'y', 'n', 'on', 'off', 
              'enabled', 'disabled', 'active', 'inactive', 'success', 'fail',
              'pass', 'failed', 'positive', 'negative', 'approve', 'reject'].includes(str);
    });
    
    if (booleanValues.length > values.length * 0.85) {
      return 'boolean';
    }
    
    return 'string';
  }

  private static calculateCorrelation(col1: ColumnInfo, col2: ColumnInfo, data: any[]): number {
    const pairs = data
      .map(row => ({ x: row[col1.name], y: row[col2.name] }))
      .filter(pair => 
        pair.x !== null && pair.x !== undefined && 
        pair.y !== null && pair.y !== undefined
      )
      .map(pair => ({ x: Number(pair.x), y: Number(pair.y) }))
      .filter(pair => !isNaN(pair.x) && !isNaN(pair.y));

    if (pairs.length < 2) return 0;

    const n = pairs.length;
    const sumX = pairs.reduce((sum, p) => sum + p.x, 0);
    const sumY = pairs.reduce((sum, p) => sum + p.y, 0);
    const sumXY = pairs.reduce((sum, p) => sum + p.x * p.y, 0);
    const sumX2 = pairs.reduce((sum, p) => sum + p.x * p.x, 0);
    const sumY2 = pairs.reduce((sum, p) => sum + p.y * p.y, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    return denominator === 0 ? 0 : numerator / denominator;
  }

  private static generateStatisticalSummary(columns: ColumnInfo[], data: any[]): StatisticalSummary {
    const numericColumns = columns.filter(c => c.type === 'number').length;
    const categoricalColumns = columns.filter(c => c.type === 'string').length;
    const dateColumns = columns.filter(c => c.type === 'date').length;
    const missingValues = columns.reduce((sum, col) => sum + col.nullCount, 0);
    
    // Calculate duplicate rows
    const uniqueRows = new Set(data.map(row => JSON.stringify(row))).size;
    const duplicateRows = data.length - uniqueRows;
    
    const dataCompleteness = ((data.length * columns.length - missingValues) / (data.length * columns.length)) * 100;
    
    // Estimate memory usage
    const estimatedSize = JSON.stringify(data).length;
    const memoryUsage = estimatedSize > 1024 * 1024 ? 
      `${(estimatedSize / (1024 * 1024)).toFixed(2)} MB` : 
      `${(estimatedSize / 1024).toFixed(2)} KB`;

    return {
      totalRows: data.length,
      totalColumns: columns.length,
      numericColumns,
      categoricalColumns,
      dateColumns,
      missingValues,
      duplicateRows,
      dataCompleteness,
      memoryUsage
    };
  }

  private static calculateCorrelationMatrix(columns: ColumnInfo[], data: any[]): CorrelationMatrix {
    const numericColumns = columns.filter(c => c.type === 'number');
    const matrix: number[][] = [];
    const strongCorrelations: Array<{
      col1: string;
      col2: string;
      correlation: number;
      strength: 'weak' | 'moderate' | 'strong' | 'very_strong';
    }> = [];

    numericColumns.forEach((col1, i) => {
      const row: number[] = [];
      numericColumns.forEach((col2, j) => {
        const correlation = i === j ? 1 : this.calculateCorrelation(col1, col2, data);
        row.push(correlation);
        
        if (i < j && Math.abs(correlation) > 0.3) {
          const strength = Math.abs(correlation) > 0.8 ? 'very_strong' :
                          Math.abs(correlation) > 0.6 ? 'strong' :
                          Math.abs(correlation) > 0.4 ? 'moderate' : 'weak';
          
          strongCorrelations.push({
            col1: col1.name,
            col2: col2.name,
            correlation,
            strength
          });
        }
      });
      matrix.push(row);
    });

    return {
      matrix,
      columnNames: numericColumns.map(c => c.name),
      strongCorrelations: strongCorrelations.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation))
    };
  }

  private static assessDataQuality(columns: ColumnInfo[], data: any[]): DataQualityReport {
    const issues: DataQualityReport['issues'] = [];
    let totalScore = 100;

    // Check for missing values
    columns.forEach(col => {
      if (col.nullCount > data.length * 0.1) {
        issues.push({
          type: 'missing_values',
          severity: col.nullCount > data.length * 0.3 ? 'high' : 'medium',
          description: `${col.name} has ${col.nullCount} missing values (${((col.nullCount / data.length) * 100).toFixed(1)}%)`,
          affectedColumns: [col.name],
          count: col.nullCount
        });
        totalScore -= col.nullCount > data.length * 0.3 ? 15 : 5;
      }
    });

    // Check for outliers
    columns.filter(c => c.type === 'number').forEach(col => {
      if (col.outliers && col.outliers.length > 0) {
        const outlierPercentage = (col.outliers.length / col.values.length) * 100;
        if (outlierPercentage > 5) {
          issues.push({
            type: 'outliers',
            severity: outlierPercentage > 15 ? 'high' : 'medium',
            description: `${col.name} has ${col.outliers.length} outliers (${outlierPercentage.toFixed(1)}%)`,
            affectedColumns: [col.name],
            count: col.outliers.length
          });
          totalScore -= outlierPercentage > 15 ? 10 : 3;
        }
      }
    });

    // Check for duplicates
    const uniqueRows = new Set(data.map(row => JSON.stringify(row))).size;
    const duplicates = data.length - uniqueRows;
    if (duplicates > 0) {
      issues.push({
        type: 'duplicates',
        severity: duplicates > data.length * 0.1 ? 'high' : 'low',
        description: `Found ${duplicates} duplicate rows`,
        affectedColumns: [],
        count: duplicates
      });
      totalScore -= duplicates > data.length * 0.1 ? 10 : 2;
    }

    const recommendations = [
      'Consider removing or imputing missing values',
      'Investigate and handle outliers appropriately',
      'Remove duplicate rows if they are not meaningful',
      'Validate data types and formats',
      'Consider data normalization for numeric columns'
    ];

    return {
      overallScore: Math.max(0, totalScore),
      issues,
      recommendations
    };
  }

  private static detectDataPatterns(columns: ColumnInfo[], data: any[]): DataPattern[] {
    const patterns: DataPattern[] = [];
    
    // Detect trends in time series data
    const dateColumns = columns.filter(c => c.type === 'date');
    const numericColumns = columns.filter(c => c.type === 'number');
    
    if (dateColumns.length > 0 && numericColumns.length > 0) {
      patterns.push({
        type: 'trend',
        description: 'Time series data detected - suitable for trend analysis',
        confidence: 0.9,
        affectedColumns: [...dateColumns.map(c => c.name), ...numericColumns.map(c => c.name)],
        details: { timeColumn: dateColumns[0].name, valueColumns: numericColumns.map(c => c.name) }
      });
    }

    // Detect clustering potential
    if (numericColumns.length >= 2) {
      patterns.push({
        type: 'clustering',
        description: 'Multiple numeric variables suitable for clustering analysis',
        confidence: 0.8,
        affectedColumns: numericColumns.map(c => c.name),
        details: { method: 'k-means', features: numericColumns.length }
      });
    }

    // Detect anomalies based on outliers
    const columnsWithOutliers = numericColumns.filter(c => c.outliers && c.outliers.length > 0);
    if (columnsWithOutliers.length > 0) {
      patterns.push({
        type: 'anomaly',
        description: 'Outliers detected in numeric columns',
        confidence: 0.7,
        affectedColumns: columnsWithOutliers.map(c => c.name),
        details: { outlierCounts: columnsWithOutliers.map(c => ({ column: c.name, count: c.outliers!.length })) }
      });
    }

    return patterns;
  }

  private static generateAdvancedInsights(
    columns: ColumnInfo[], 
    data: any[], 
    correlationMatrix: CorrelationMatrix,
    patterns: DataPattern[]
  ): string[] {
    const insights: string[] = [];
    const numericColumns = columns.filter(c => c.type === 'number');
    const categoricalColumns = columns.filter(c => c.type === 'string');
    const dateColumns = columns.filter(c => c.type === 'date');
    
    // Basic dataset insights
    insights.push(`Comprehensive analysis of ${data.length.toLocaleString()} rows across ${columns.length} variables`);
    insights.push(`Data composition: ${numericColumns.length} numeric, ${categoricalColumns.length} categorical, ${dateColumns.length} temporal variables`);
    
    // Statistical insights
    if (numericColumns.length > 0) {
      const avgSkewness = numericColumns.reduce((sum, col) => sum + (col.skewness || 0), 0) / numericColumns.length;
      const skewnessDescription = Math.abs(avgSkewness) > 1 ? 'highly skewed' : 
                                 Math.abs(avgSkewness) > 0.5 ? 'moderately skewed' : 'approximately normal';
      insights.push(`Numeric distributions are ${skewnessDescription} (avg skewness: ${avgSkewness.toFixed(2)})`);
    }
    
    // Correlation insights
    if (correlationMatrix.strongCorrelations.length > 0) {
      const strongest = correlationMatrix.strongCorrelations[0];
      insights.push(`Strongest correlation: ${strongest.col1} ↔ ${strongest.col2} (r=${strongest.correlation.toFixed(3)})`);
      insights.push(`Found ${correlationMatrix.strongCorrelations.length} significant correlations for multivariate analysis`);
    }
    
    // Pattern insights
    patterns.forEach(pattern => {
      insights.push(`${pattern.type.charAt(0).toUpperCase() + pattern.type.slice(1)} pattern detected: ${pattern.description}`);
    });
    
    // Advanced analytics capabilities
    const capabilities = [];
    if (numericColumns.length >= 2) capabilities.push('correlation analysis', 'regression modeling');
    if (numericColumns.length >= 3) capabilities.push('principal component analysis', 'clustering');
    if (dateColumns.length > 0) capabilities.push('time series forecasting', 'seasonal decomposition');
    if (categoricalColumns.length > 0) capabilities.push('categorical analysis', 'chi-square testing');
    
    if (capabilities.length > 0) {
      insights.push(`Advanced analytics available: ${capabilities.join(', ')}`);
    }
    
    // Data quality insights
    const avgCompleteness = columns.reduce((sum, col) => sum + col.dataQuality!, 0) / columns.length;
    insights.push(`Data quality score: ${avgCompleteness.toFixed(1)}% complete across all variables`);
    
    return insights;
  }

  private static generateRecommendations(
    columns: ColumnInfo[], 
    data: any[], 
    dataQuality: DataQualityReport,
    patterns: DataPattern[]
  ): AnalysisRecommendation[] {
    const recommendations: AnalysisRecommendation[] = [];
    
    // Visualization recommendations
    recommendations.push({
      category: 'visualization',
      title: 'Create Correlation Heatmap',
      description: 'Visualize relationships between numeric variables using a correlation matrix',
      priority: 'high',
      implementation: 'Use correlation matrix widget with all numeric columns'
    });
    
    if (patterns.some(p => p.type === 'trend')) {
      recommendations.push({
        category: 'visualization',
        title: 'Time Series Dashboard',
        description: 'Build comprehensive time series visualizations with trend and seasonal analysis',
        priority: 'high',
        implementation: 'Create line charts, seasonal decomposition, and forecasting widgets'
      });
    }
    
    // Statistical analysis recommendations
    const numericColumns = columns.filter(c => c.type === 'number');
    if (numericColumns.length >= 2) {
      recommendations.push({
        category: 'statistical_analysis',
        title: 'Multivariate Statistical Analysis',
        description: 'Perform comprehensive statistical testing and relationship analysis',
        priority: 'medium',
        implementation: 'Use statistical summary widgets and hypothesis testing'
      });
    }
    
    // Data cleaning recommendations
    if (dataQuality.overallScore < 80) {
      recommendations.push({
        category: 'data_cleaning',
        title: 'Data Quality Improvement',
        description: 'Address missing values, outliers, and data inconsistencies',
        priority: 'high',
        implementation: 'Apply data cleaning techniques before analysis'
      });
    }
    
    // Machine learning recommendations
    if (numericColumns.length >= 3 && data.length > 100) {
      recommendations.push({
        category: 'machine_learning',
        title: 'Predictive Modeling',
        description: 'Build predictive models using machine learning algorithms',
        priority: 'medium',
        implementation: 'Consider regression, classification, or clustering models'
      });
    }
    
    return recommendations;
  }

  private static suggestAdvancedCharts(
    columns: ColumnInfo[], 
    data: any[],
    correlationMatrix: CorrelationMatrix,
    patterns: DataPattern[]
  ): ChartSuggestion[] {
    const suggestions: ChartSuggestion[] = [];
    const numericColumns = columns.filter(c => c.type === 'number');
    const categoricalColumns = columns.filter(c => c.type === 'string' && c.uniqueValues < 20 && c.uniqueValues > 1);
    const dateColumns = columns.filter(c => c.type === 'date');
    
    // UNIVARIATE ANALYSIS - Enhanced
    numericColumns.forEach(numCol => {
      // Advanced histogram with statistical overlays
      suggestions.push({
        type: 'histogram',
        title: `${numCol.name} Distribution Analysis`,
        xColumn: numCol.name,
        yColumn: 'frequency',
        description: `Comprehensive distribution analysis with normal curve overlay and statistical markers`,
        priority: 10,
        category: 'univariate',
        insights: [
          `Mean: ${numCol.avg?.toFixed(2)}`,
          `Std Dev: ${numCol.stdDev?.toFixed(2)}`,
          `Skewness: ${numCol.skewness?.toFixed(2)}`,
          `Outliers: ${numCol.outliers?.length || 0}`
        ],
        statisticalTests: ['Shapiro-Wilk normality test', 'Anderson-Darling test']
      });

      // Only generate univariate boxplot if there are no categorical columns
      // Otherwise it will be generated in bivariate analysis
      if (categoricalColumns.length === 0) {
        suggestions.push({
          type: 'boxplot',
          title: `${numCol.name} Box Plot Analysis`,
          xColumn: 'category',
          yColumn: numCol.name,
          description: `Five-number summary with outlier detection and quartile analysis`,
          priority: 9,
          category: 'univariate',
          insights: [
            `Median: ${numCol.median?.toFixed(2)}`,
            `IQR: ${((numCol.percentiles?.p75 || 0) - (numCol.percentiles?.p25 || 0)).toFixed(2)}`,
            `Outliers: ${numCol.outliers?.length || 0} detected`
          ]
        });
      }

      // Violin plot for distribution shape
      suggestions.push({
        type: 'violin',
        title: `${numCol.name} Violin Plot`,
        xColumn: 'category',
        yColumn: numCol.name,
        description: `Kernel density estimation showing distribution shape and density`,
        priority: 8,
        category: 'univariate'
      });

      // Q-Q plot for normality assessment
      suggestions.push({
        type: 'density',
        title: `${numCol.name} Density Plot`,
        xColumn: numCol.name,
        yColumn: 'density',
        description: `Probability density function with normal distribution comparison`,
        priority: 7,
        category: 'univariate'
      });
    });

    // Enhanced categorical analysis - prioritize most appropriate visualization
    categoricalColumns.forEach(catCol => {
      // Choose the most appropriate chart type based on data characteristics
      if (catCol.uniqueValues <= 5) {
        // For few categories, pie chart is more intuitive
        suggestions.push({
          type: 'pie',
          title: `${catCol.name} Distribution`,
          xColumn: catCol.name,
          yColumn: 'count',
          description: `Proportional analysis with chi-square goodness of fit`,
          priority: 9,
          category: 'univariate',
          insights: [
            `Categories: ${catCol.uniqueValues}`,
            `Mode: ${catCol.mode}`,
            `Entropy: ${this.calculateEntropy(catCol.values).toFixed(2)}`
          ],
          statisticalTests: ['Chi-square goodness of fit test']
        });
      } else {
        // For many categories, bar chart is better
        suggestions.push({
          type: 'bar',
          title: `${catCol.name} Frequency Analysis`,
          xColumn: catCol.name,
          yColumn: 'count',
          description: `Frequency distribution with statistical significance testing`,
          priority: 9,
          category: 'univariate',
          insights: [
            `Categories: ${catCol.uniqueValues}`,
            `Mode: ${catCol.mode}`,
            `Entropy: ${this.calculateEntropy(catCol.values).toFixed(2)}`
          ]
        });
      }
    });

    // BIVARIATE ANALYSIS - Advanced
    for (let i = 0; i < numericColumns.length; i++) {
      for (let j = i + 1; j < numericColumns.length; j++) {
        const col1 = numericColumns[i];
        const col2 = numericColumns[j];
        const correlation = correlationMatrix.strongCorrelations.find(
          c => (c.col1 === col1.name && c.col2 === col2.name) || 
               (c.col1 === col2.name && c.col2 === col1.name)
        );

        // Enhanced scatter plot with regression
        suggestions.push({
          type: 'scatter',
          title: `${col1.name} vs ${col2.name} Correlation`,
          xColumn: col1.name,
          yColumn: col2.name,
          description: `Scatter plot with regression line and confidence intervals`,
          priority: correlation ? 10 : 7,
          category: 'bivariate',
          config: { 
            showRegression: true, 
            showConfidenceInterval: true,
            correlation: correlation?.correlation 
          },
          insights: correlation ? [
            `Correlation: ${correlation.correlation.toFixed(3)}`,
            `Strength: ${correlation.strength}`,
            `R²: ${(correlation.correlation ** 2).toFixed(3)}`
          ] : [],
          statisticalTests: ['Pearson correlation test', 'Spearman rank correlation']
        });

        // Hexbin plot for large datasets
        if (data.length > 1000) {
          suggestions.push({
            type: 'hexbin',
            title: `${col1.name} vs ${col2.name} Density`,
            xColumn: col1.name,
            yColumn: col2.name,
            description: `Hexagonal binning for large dataset visualization`,
            priority: 6,
            category: 'bivariate'
          });
        }
      }
    }

    // Categorical vs Numeric analysis
    categoricalColumns.forEach(catCol => {
      numericColumns.forEach(numCol => {
        suggestions.push({
          type: 'grouped-bar',
          title: `${numCol.name} by ${catCol.name}`,
          xColumn: catCol.name,
          yColumn: numCol.name,
          description: `Group comparison with ANOVA and post-hoc testing`,
          priority: 8,
          category: 'bivariate',
          config: { aggregation: 'mean', showErrorBars: true },
          statisticalTests: ['One-way ANOVA', 'Tukey HSD post-hoc test']
        });

        suggestions.push({
          type: 'boxplot',
          title: `${numCol.name} Distribution by ${catCol.name}`,
          xColumn: catCol.name,
          yColumn: numCol.name,
          description: `Comparative box plots with statistical testing`,
          priority: 7,
          category: 'bivariate',
          statisticalTests: ['Kruskal-Wallis test', 'Mann-Whitney U test']
        });
      });
    });

    // TIME SERIES ANALYSIS - Comprehensive
    if (dateColumns.length > 0) {
      const dateCol = dateColumns[0];

      // Only generate time series for the most important numeric columns to avoid clutter
      // Sort by variance to identify most varying/interesting columns
      const priorityNumericColumns = numericColumns
        .sort((a, b) => (b.variance || 0) - (a.variance || 0))
        .slice(0, Math.min(3, numericColumns.length)); // Limit to top 3 numeric columns

      priorityNumericColumns.forEach((numCol, index) => {
        // Advanced time series plot - higher priority for first column
        suggestions.push({
          type: 'timeseries',
          title: `${numCol.name} Time Series Analysis`,
          xColumn: dateCol.name,
          yColumn: numCol.name,
          description: `Comprehensive time series with trend, seasonality, and forecasting`,
          priority: 10 - index, // Decreasing priority
          category: 'timeseries',
          config: { 
            showTrend: true, 
            showSeasonality: true, 
            forecastPeriods: 12 
          },
          insights: [
            'Trend analysis available',
            'Seasonal decomposition',
            'Forecasting capability'
          ],
          statisticalTests: ['Augmented Dickey-Fuller test', 'KPSS test']
        });

        // Only generate seasonal decomposition for the most important column
        if (index === 0) {
          suggestions.push({
            type: 'seasonal',
            title: `${numCol.name} Seasonal Decomposition`,
            xColumn: dateCol.name,
            yColumn: numCol.name,
            description: `Decompose time series into trend, seasonal, and residual components`,
            priority: 9,
            category: 'timeseries'
          });

          suggestions.push({
            type: 'autocorr',
            title: `${numCol.name} Autocorrelation`,
            xColumn: 'lag',
            yColumn: 'correlation',
            description: `Autocorrelation function for time series analysis`,
            priority: 8,
            category: 'timeseries'
          });
        }
      });
    }

    // MULTIVARIATE ANALYSIS
    if (numericColumns.length >= 3) {
      // Correlation matrix heatmap
      suggestions.push({
        type: 'correlation',
        title: 'Correlation Matrix Heatmap',
        xColumn: 'variable1',
        yColumn: 'variable2',
        description: `Comprehensive correlation analysis with hierarchical clustering`,
        priority: 10,
        category: 'correlation',
        config: { isMatrix: true, showClustering: true },
        insights: [
          `${correlationMatrix.strongCorrelations.length} significant correlations`,
          'Hierarchical clustering available',
          'Network analysis possible'
        ]
      });

      // Parallel coordinates plot
      suggestions.push({
        type: 'parallel',
        title: 'Parallel Coordinates Plot',
        xColumn: 'variables',
        yColumn: 'values',
        description: `Multivariate visualization showing relationships across all numeric variables`,
        priority: 8,
        category: 'multivariate'
      });

      // Principal Component Analysis
      suggestions.push({
        type: 'pca',
        title: 'Principal Component Analysis',
        xColumn: 'PC1',
        yColumn: 'PC2',
        description: `Dimensionality reduction and variance explanation analysis`,
        priority: 9,
        category: 'advanced',
        insights: [
          'Dimensionality reduction',
          'Variance explanation',
          'Feature importance'
        ]
      });
    }

    // SPECIALIZED VISUALIZATIONS
    
    // Treemap for hierarchical categorical data
    if (categoricalColumns.length >= 2) {
      suggestions.push({
        type: 'treemap',
        title: 'Hierarchical Category Analysis',
        xColumn: categoricalColumns[0].name,
        yColumn: 'count',
        description: `Hierarchical visualization of categorical relationships`,
        priority: 7,
        category: 'specialized',
        config: { hierarchy: categoricalColumns.slice(0, 3).map(c => c.name) }
      });
    }

    // Sankey diagram for flow analysis
    if (categoricalColumns.length >= 2 && numericColumns.length >= 1) {
      suggestions.push({
        type: 'sankey',
        title: 'Flow Analysis Diagram',
        xColumn: categoricalColumns[0].name,
        yColumn: categoricalColumns[1].name,
        description: `Flow visualization showing relationships between categorical variables`,
        priority: 6,
        category: 'specialized'
      });
    }

    // Network analysis for correlation relationships
    if (correlationMatrix.strongCorrelations.length >= 3) {
      suggestions.push({
        type: 'network',
        title: 'Variable Relationship Network',
        xColumn: 'source',
        yColumn: 'target',
        description: `Network graph showing variable relationships based on correlations`,
        priority: 7,
        category: 'specialized',
        config: { 
          threshold: 0.5,
          layout: 'force-directed'
        }
      });
    }

    // ADVANCED STATISTICAL VISUALIZATIONS

    // Regression analysis plots
    if (correlationMatrix.strongCorrelations.length > 0) {
      const strongest = correlationMatrix.strongCorrelations[0];
      suggestions.push({
        type: 'regression',
        title: `${strongest.col1} vs ${strongest.col2} Regression`,
        xColumn: strongest.col1,
        yColumn: strongest.col2,
        description: `Advanced regression analysis with residual plots and diagnostics`,
        priority: 9,
        category: 'advanced',
        config: {
          showResiduals: true,
          showDiagnostics: true,
          polynomialDegree: 1
        },
        statisticalTests: ['F-test for regression', 'Durbin-Watson test']
      });
    }

    // Clustering visualization
    if (numericColumns.length >= 2 && data.length > 50) {
      suggestions.push({
        type: 'cluster',
        title: 'K-Means Clustering Analysis',
        xColumn: numericColumns[0].name,
        yColumn: numericColumns[1].name,
        description: `Unsupervised clustering with optimal cluster determination`,
        priority: 8,
        category: 'advanced',
        config: {
          algorithm: 'kmeans',
          maxClusters: Math.min(10, Math.floor(Math.sqrt(data.length / 2)))
        }
      });
    }

    // Implement sophisticated deduplication and ranking
    const deduplicated = this.deduplicateChartSuggestions(suggestions);
    const rankedSuggestions = this.rankChartRelevance(deduplicated, columns, data);
    
    return rankedSuggestions
      .sort((a, b) => b.priority - a.priority)
      .slice(0, 20); // Return top 20 unique, high-quality suggestions
  }

  // Advanced deduplication method to prevent duplicate chart suggestions
  private static deduplicateChartSuggestions(suggestions: ChartSuggestion[]): ChartSuggestion[] {
    const uniqueSuggestions: ChartSuggestion[] = [];
    const seenCombinations = new Set<string>();
    
    suggestions.forEach(suggestion => {
      // Create a unique key based on chart type and column combinations
      const key = this.generateChartKey(suggestion);
      
      if (!seenCombinations.has(key)) {
        seenCombinations.add(key);
        uniqueSuggestions.push(suggestion);
      } else {
        // If we have a duplicate, keep the one with higher priority
        const existingIndex = uniqueSuggestions.findIndex(s => 
          this.generateChartKey(s) === key
        );
        
        if (existingIndex !== -1 && suggestion.priority > uniqueSuggestions[existingIndex].priority) {
          uniqueSuggestions[existingIndex] = suggestion;
        }
      }
    });
    
    return uniqueSuggestions;
  }

  private static generateChartKey(suggestion: ChartSuggestion): string {
    // Create a standardized key for deduplication
    const cols = [suggestion.xColumn, suggestion.yColumn].sort().join('|');
    const category = suggestion.category;
    const type = suggestion.type;
    
    // Special handling for similar chart types that serve different purposes
    if (type === 'boxplot' && category === 'univariate') {
      return `${type}|univariate|${suggestion.yColumn}`;
    } else if (type === 'boxplot' && category === 'bivariate') {
      return `${type}|bivariate|${cols}`;
    } else if (type === 'bar' || type === 'pie') {
      return `categorical|${suggestion.xColumn}`;
    } else {
      return `${type}|${category}|${cols}`;
    }
  }

  private static rankChartRelevance(suggestions: ChartSuggestion[], columns: ColumnInfo[], data: any[]): ChartSuggestion[] {
    return suggestions.map(suggestion => {
      let relevanceScore = suggestion.priority;
      
      // Boost priority for charts involving columns with more variance (more interesting)
      if (suggestion.yColumn) {
        const yCol = columns.find(c => c.name === suggestion.yColumn);
        if (yCol?.variance && yCol.variance > 0) {
          relevanceScore += Math.min(5, Math.log10(yCol.variance + 1));
        }
      }
      
      // Boost priority for columns with correlations
      if (suggestion.xColumn && suggestion.yColumn) {
        const xCol = columns.find(c => c.name === suggestion.xColumn);
        if (xCol?.correlations?.[suggestion.yColumn]) {
          const correlation = Math.abs(xCol.correlations[suggestion.yColumn]);
          if (correlation > 0.3) {
            relevanceScore += correlation * 3; // Strong correlations are very interesting
          }
        }
      }
      
      // Boost priority for time series if data has good temporal coverage
      if (suggestion.category === 'timeseries' && data.length > 100) {
        relevanceScore += 2;
      }
      
      // Reduce priority for categories with too many unique values (cluttered charts)
      if (suggestion.type === 'pie' || suggestion.type === 'bar') {
        const catCol = columns.find(c => c.name === suggestion.xColumn);
        if (catCol && catCol.uniqueValues > 15) {
          relevanceScore -= 3;
        }
      }
      
      return {
        ...suggestion,
        priority: Math.round(relevanceScore * 10) / 10 // Round to 1 decimal place
      };
    });
  }

  private static calculateEntropy(values: any[]): number {
    const frequency: { [key: string]: number } = {};
    values.forEach(val => {
      const key = String(val);
      frequency[key] = (frequency[key] || 0) + 1;
    });
    
    const total = values.length;
    let entropy = 0;
    
    Object.values(frequency).forEach(count => {
      const probability = count / total;
      if (probability > 0) {
        entropy -= probability * Math.log2(probability);
      }
    });
    
    return entropy;
  }

  // Statistical validation and advanced metrics
  private static validateStatisticalAssumptions(columns: ColumnInfo[]): void {
    columns.filter(c => c.type === 'number').forEach(col => {
      // Normality test (simplified Shapiro-Wilk approximation)
      if (col.values.length > 3 && col.stdDev && col.stdDev > 0) {
        const normalizedValues = col.values.map(v => (Number(v) - col.avg!) / col.stdDev!);
        const w = this.calculateShapiroWilkStatistic(normalizedValues);
        col.normalityTest = { statistic: w, isNormal: w > 0.9 };
      }

      // Calculate coefficient of variation
      if (col.avg && col.stdDev) {
        col.coefficientOfVariation = (col.stdDev / Math.abs(col.avg)) * 100;
      }

      // Calculate confidence intervals
      if (col.avg && col.stdDev && col.values.length > 1) {
        const n = col.values.length;
        const tValue = 1.96; // Approximate 95% CI for large samples
        const margin = tValue * (col.stdDev / Math.sqrt(n));
        col.confidenceInterval = {
          lower: col.avg - margin,
          upper: col.avg + margin,
          level: 95
        };
      }
    });
  }

  private static calculateShapiroWilkStatistic(normalizedValues: number[]): number {
    if (normalizedValues.length < 3) return 1;
    
    const n = normalizedValues.length;
    const sorted = [...normalizedValues].sort((a, b) => a - b);
    
    // Simplified approximation of Shapiro-Wilk test
    let numerator = 0;
    let denominator = 0;
    
    for (let i = 0; i < n; i++) {
      const weight = this.getShapiroWilkWeight(i, n);
      numerator += weight * sorted[i];
      denominator += Math.pow(sorted[i], 2);
    }
    
    return Math.pow(numerator, 2) / denominator;
  }

  private static getShapiroWilkWeight(i: number, n: number): number {
    // Simplified weights for Shapiro-Wilk test
    const mid = (n - 1) / 2;
    return Math.abs(i - mid) / n;
  }

  // Enhanced data profiling
  private static profileDataDistribution(column: ColumnInfo): void {
    if (column.type !== 'number' || !column.values.length) return;

    const values = column.values.map(v => Number(v));
    
    // Calculate additional percentiles
    const sorted = [...values].sort((a, b) => a - b);
    const n = values.length;
    
    column.percentiles = {
      ...column.percentiles,
      p1: sorted[Math.floor(n * 0.01)],
      p5: sorted[Math.floor(n * 0.05)],
      p10: sorted[Math.floor(n * 0.10)],
      p25: sorted[Math.floor(n * 0.25)],
      p50: sorted[Math.floor(n * 0.50)],
      p75: sorted[Math.floor(n * 0.75)],
      p90: sorted[Math.floor(n * 0.90)],
      p95: sorted[Math.floor(n * 0.95)],
      p99: sorted[Math.floor(n * 0.99)]
    };

    // Range and spread metrics
    column.range = column.max! - column.min!;
    column.interquartileRange = column.percentiles.p75 - column.percentiles.p25;
    
    // Robust statistics (less sensitive to outliers)
    column.robustMean = (column.percentiles.p25 + column.percentiles.p50 + column.percentiles.p75) / 3;
    column.medianAbsoluteDeviation = this.calculateMAD(values, column.median!);
  }

  private static calculateMAD(values: number[], median: number): number {
    const deviations = values.map(v => Math.abs(v - median));
    deviations.sort((a, b) => a - b);
    const n = deviations.length;
    return n % 2 === 0 ? 
      (deviations[n/2 - 1] + deviations[n/2]) / 2 : 
      deviations[Math.floor(n/2)];
  }
}