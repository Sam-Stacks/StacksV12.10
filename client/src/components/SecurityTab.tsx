import React from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  AlertTriangle,
  Lock,
  Key,
  AlertCircle,
  CheckCircle,
  Package,
  Code,
  Bug,
  ShieldAlert,
  ChevronRight,
  ExternalLink,
  Info
} from 'lucide-react';

interface SecurityTabProps {
  securityData: any;
  repository: any;
}

const SecurityTab: React.FC<SecurityTabProps> = ({ securityData, repository }) => {
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical':
        return 'text-red-400 bg-red-400/10 border-red-400/30';
      case 'high':
        return 'text-orange-400 bg-orange-400/10 border-orange-400/30';
      case 'medium':
        return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 'low':
        return 'text-blue-400 bg-blue-400/10 border-blue-400/30';
      default:
        return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
    }
  };

  const getSecurityScoreColor = (score: number) => {
    if (score >= 90) return 'from-green-400 to-emerald-600';
    if (score >= 70) return 'from-yellow-400 to-orange-400';
    if (score >= 50) return 'from-orange-400 to-red-400';
    return 'from-red-400 to-red-600';
  };

  const getSecurityGrade = (score: number) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (!securityData) {
    return (
      <div className="glass-strong rounded-2xl p-12 text-center">
        <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-white mb-2">No Security Data Available</h3>
        <p className="text-gray-400">Security analysis data is not available for this repository.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Security Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-strong rounded-2xl p-8"
      >
        <div className="text-center mb-8">
          <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${getSecurityScoreColor(securityData.securityScore || 100)} flex items-center justify-center mx-auto mb-4 glow-neon`}>
            <div className="text-center">
              <div className="text-3xl font-black text-white">{getSecurityGrade(securityData.securityScore || 100)}</div>
              <div className="text-xs text-white/80">Grade</div>
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">
            Security Score: {securityData.securityScore || 100}/100
          </h3>
          <p className="text-gray-300">
            {securityData.criticalIssues?.length || 0} code security issues detected
          </p>
          <p className="text-gray-400 text-sm mt-1">
            (hardcoded secrets, injection risks, etc.)
          </p>
        </div>

        {/* Security Summary */}
        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-400 mb-2 text-center">Dependency Vulnerabilities from GitHub</h4>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass p-4 rounded-xl text-center">
            <ShieldAlert className="w-6 h-6 text-red-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">
              {securityData.vulnerabilityAlerts?.filter((v: any) => v.security_vulnerability.severity === 'critical').length || 0}
            </div>
            <div className="text-gray-400 text-sm">Critical</div>
          </div>
          <div className="glass p-4 rounded-xl text-center">
            <AlertTriangle className="w-6 h-6 text-orange-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">
              {securityData.vulnerabilityAlerts?.filter((v: any) => v.security_vulnerability.severity === 'high').length || 0}
            </div>
            <div className="text-gray-400 text-sm">High</div>
          </div>
          <div className="glass p-4 rounded-xl text-center">
            <AlertCircle className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">
              {securityData.vulnerabilityAlerts?.filter((v: any) => v.security_vulnerability.severity === 'medium').length || 0}
            </div>
            <div className="text-gray-400 text-sm">Medium</div>
          </div>
          <div className="glass p-4 rounded-xl text-center">
            <Info className="w-6 h-6 text-blue-400 mx-auto mb-2" />
            <div className="text-2xl font-bold text-white">
              {securityData.vulnerabilityAlerts?.filter((v: any) => v.security_vulnerability.severity === 'low').length || 0}
            </div>
            <div className="text-gray-400 text-sm">Low</div>
          </div>
        </div>
      </motion.div>

      {/* Critical Security Issues */}
      {securityData.criticalIssues && securityData.criticalIssues.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-strong rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <ShieldAlert className="w-6 h-6 text-red-400" />
            <h3 className="text-xl font-bold text-white">Critical Security Issues</h3>
            <span className="px-2 py-1 bg-red-400/20 text-red-400 text-xs font-bold rounded-full">
              {securityData.criticalIssues.length}
            </span>
          </div>
          <div className="space-y-3">
            {securityData.criticalIssues.map((issue: string, index: number) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start gap-3 p-4 glass rounded-xl border border-red-400/20"
              >
                <div className="w-2 h-2 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                <p className="text-gray-300 flex-1">{issue}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Vulnerability Details */}
      {securityData.vulnerabilityAlerts && securityData.vulnerabilityAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-strong rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Bug className="w-6 h-6 text-orange-400" />
            <h3 className="text-xl font-bold text-white">Dependency Vulnerabilities</h3>
            <span className="px-2 py-1 bg-orange-400/20 text-orange-400 text-xs font-bold rounded-full">
              {securityData.vulnerabilityAlerts.length}
            </span>
          </div>
          
          <div className="space-y-4">
            {securityData.vulnerabilityAlerts.slice(0, 10).map((alert: any, index: number) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass rounded-xl p-4 border border-gray-700/50"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Package className="w-5 h-5 text-gray-400" />
                    <h4 className="font-bold text-white">
                      {alert.dependency.package.name}
                    </h4>
                    <span className={`px-2 py-1 text-xs font-bold rounded-full border ${getSeverityColor(alert.security_vulnerability.severity)}`}>
                      {alert.security_vulnerability.severity.toUpperCase()}
                    </span>
                  </div>
                  {alert.html_url && (
                    <a
                      href={alert.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
                
                <p className="text-gray-300 text-sm mb-2">
                  {alert.security_advisory.summary}
                </p>
                
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span>Version: {alert.dependency.manifest_path}</span>
                  {alert.security_advisory.published_at && (
                    <span>Published: {formatDate(alert.security_advisory.published_at)}</span>
                  )}
                </div>
              </motion.div>
            ))}
            
            {securityData.vulnerabilityAlerts.length > 10 && (
              <p className="text-center text-gray-400 text-sm">
                And {securityData.vulnerabilityAlerts.length - 10} more vulnerabilities...
              </p>
            )}
          </div>
        </motion.div>
      )}

      {/* Code Scanning Alerts */}
      {securityData.codeScanningAlerts && securityData.codeScanningAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-strong rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Code className="w-6 h-6 text-purple-400" />
            <h3 className="text-xl font-bold text-white">Code Security Issues</h3>
            <span className="px-2 py-1 bg-purple-400/20 text-purple-400 text-xs font-bold rounded-full">
              {securityData.codeScanningAlerts.length}
            </span>
          </div>
          
          <div className="space-y-4">
            {securityData.codeScanningAlerts.slice(0, 10).map((alert: any, index: number) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass rounded-xl p-4 border border-gray-700/50"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-bold text-white">{alert.rule.name}</h4>
                  <span className={`px-2 py-1 text-xs font-bold rounded-full border ${getSeverityColor(alert.rule.security_severity_level || 'medium')}`}>
                    {(alert.rule.security_severity_level || 'medium').toUpperCase()}
                  </span>
                </div>
                
                <p className="text-gray-300 text-sm mb-2">
                  {alert.rule.description}
                </p>
                
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span>Location: {alert.most_recent_instance.location.path}:{alert.most_recent_instance.location.start_line}</span>
                  <span>State: {alert.state}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Security Recommendations */}
      {securityData.recommendations && securityData.recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-strong rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-6 h-6 text-green-400" />
            <h3 className="text-xl font-bold text-white">Security Recommendations</h3>
          </div>
          
          <div className="space-y-3">
            {securityData.recommendations.map((recommendation: string, index: number) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-start gap-3 p-4 glass rounded-xl hover:bg-gray-800/30 transition-colors"
              >
                <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                <p className="text-gray-300">{recommendation}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Dependency Overview */}
      {securityData.dependencyGraph && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-strong rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Package className="w-6 h-6 text-blue-400" />
            <h3 className="text-xl font-bold text-white">Dependency Overview</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass p-4 rounded-xl">
              <div className="text-2xl font-bold text-white mb-1">
                {securityData.dependencyGraph.total_count || 0}
              </div>
              <div className="text-gray-400 text-sm">Total Dependencies</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-2xl font-bold text-orange-400 mb-1">
                {securityData.vulnerabilityAlerts?.length || 0}
              </div>
              <div className="text-gray-400 text-sm">Vulnerable Dependencies</div>
            </div>
            <div className="glass p-4 rounded-xl">
              <div className="text-2xl font-bold text-green-400 mb-1">
                {((securityData.dependencyGraph.total_count - (securityData.vulnerabilityAlerts?.length || 0)) / securityData.dependencyGraph.total_count * 100).toFixed(0)}%
              </div>
              <div className="text-gray-400 text-sm">Secure Dependencies</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default SecurityTab;