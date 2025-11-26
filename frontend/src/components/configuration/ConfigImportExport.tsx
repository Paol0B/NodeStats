import React, { useState, useRef } from 'react';
import styled from 'styled-components';
import { FiDownload, FiUpload, FiCheck, FiAlertCircle, FiX } from 'react-icons/fi';
import { configAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Modal, ModalContent, Button, Flex, FormGroup, Label } from '../common/StyledComponents';

const ConfigSection = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.medium};
  padding: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const SectionTitle = styled.h3`
  margin: 0 0 ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.text};
  font-size: 16px;
  font-weight: 600;
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  font-size: 13px;
`;

const FileInput = styled.input`
  display: none;
`;

const FileLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: 6px 12px;
  background: ${({ theme }) => theme.colors.backgroundSecondary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.small};
  cursor: pointer;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
  transition: all 0.2s ease;

  &:hover {
    background: ${({ theme }) => theme.colors.primary};
    color: white;
  }
  
  svg {
    width: 14px;
    height: 14px;
  }
`;

const FileName = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 13px;
  margin-left: ${({ theme }) => theme.spacing.sm};
`;

const ValidationResults = styled.div<{ type: 'success' | 'warning' | 'error' }>`
  background: ${({ theme, type }) =>
    type === 'success' ? theme.colors.success + '20' :
    type === 'warning' ? theme.colors.warning + '20' :
    theme.colors.error + '20'};
  border: 1px solid ${({ theme, type }) =>
    type === 'success' ? theme.colors.success :
    type === 'warning' ? theme.colors.warning :
    theme.colors.error};
  border-radius: ${({ theme }) => theme.borderRadius.small};
  padding: ${({ theme }) => theme.spacing.md};
  margin-top: ${({ theme }) => theme.spacing.md};
`;

const ValidationTitle = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  font-weight: 600;
  font-size: 13px;
  margin-bottom: ${({ theme }) => theme.spacing.xs};
  
  svg {
    width: 14px;
    height: 14px;
  }
`;

const ValidationList = styled.ul`
  margin: ${({ theme }) => theme.spacing.xs} 0 0 ${({ theme }) => theme.spacing.md};
  font-size: 12px;
  
  li {
    margin-bottom: 2px;
  }
`;

const RadioGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const RadioLabel = styled.label`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};

  input {
    cursor: pointer;
  }
`;

const WarningText = styled.p`
  color: ${({ theme }) => theme.colors.error};
  font-size: 12px;
  margin-top: ${({ theme }) => theme.spacing.sm};
  font-weight: 500;
`;

interface ValidationResult {
  valid: boolean;
  nodeCount?: number;
  issues?: string[];
  warnings?: string[];
}

interface ImportResult {
  success: boolean;
  imported: number;
  updated: number;
  errors: number;
  errorDetails?: string[];
}

export const ConfigImportExport: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [showImportModal, setShowImportModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      setIsProcessing(true);
      const blob = await configAPI.exportConfig();
      
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nodestats-config-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success('Configuration exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export configuration');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setValidationResult(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      const result = await configAPI.validateConfig(data);
      setValidationResult(result);
      
      if (result.valid) {
        toast.success('Configuration file is valid');
      } else {
        toast.error('Configuration file has validation errors');
      }
    } catch (error) {
      console.error('Validation error:', error);
      toast.error('Invalid JSON file');
      setValidationResult({
        valid: false,
        issues: ['Invalid JSON format'],
      });
    }
  };

  const handleImport = async () => {
    if (!selectedFile || !validationResult?.valid) {
      toast.error('Please select a valid configuration file');
      return;
    }

    try {
      setIsProcessing(true);
      const text = await selectedFile.text();
      const data = JSON.parse(text);
      
      const result: ImportResult = await configAPI.importConfig(data, importMode);
      
      if (result.success) {
        toast.success(
          `Import completed: ${result.imported} imported, ${result.updated} updated` +
          (result.errors > 0 ? `, ${result.errors} errors` : '')
        );
        
        setSelectedFile(null);
        setValidationResult(null);
        setShowImportModal(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        toast.error('Import failed');
      }
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Failed to import configuration');
    } finally {
      setIsProcessing(false);
    }
  };

  const openImportModal = () => {
    if (!selectedFile || !validationResult?.valid) {
      toast.error('Please select a valid configuration file');
      return;
    }
    setShowImportModal(true);
  };

  return (
    <>
      <ConfigSection>
        <SectionTitle>Export Configuration</SectionTitle>
        <Description>
          Download your complete infrastructure configuration as a JSON file.
        </Description>
        <Button onClick={handleExport} disabled={isProcessing} style={{ fontSize: '13px', padding: '6px 12px' }}>
          <FiDownload size={14} style={{ marginRight: '6px' }} />
          {isProcessing ? 'Exporting...' : 'Export'}
        </Button>
      </ConfigSection>

      <ConfigSection>
        <SectionTitle>Import Configuration</SectionTitle>
        <Description>
          Upload a previously exported configuration file.
        </Description>
        
        <Flex gap="12px" align="center">
          <FileInput
            ref={fileInputRef}
            type="file"
            id="config-file"
            accept=".json"
            onChange={handleFileSelect}
          />
          <FileLabel htmlFor="config-file">
            <FiUpload />
            Choose File
          </FileLabel>
          {selectedFile && <FileName>{selectedFile.name}</FileName>}
        </Flex>

        {validationResult && (
          <ValidationResults type={validationResult.valid ? 'success' : 'error'}>
            <ValidationTitle>
              {validationResult.valid ? (
                <>
                  <FiCheck color="green" />
                  Valid
                </>
              ) : (
                <>
                  <FiAlertCircle color="red" />
                  Invalid
                </>
              )}
            </ValidationTitle>
            
            {validationResult.nodeCount !== undefined && (
              <p style={{ fontSize: '12px' }}>Found {validationResult.nodeCount} nodes</p>
            )}
            
            {validationResult.issues && validationResult.issues.length > 0 && (
              <>
                <strong style={{ fontSize: '12px' }}>Issues:</strong>
                <ValidationList>
                  {validationResult.issues.map((issue, index) => (
                    <li key={index}>{issue}</li>
                  ))}
                </ValidationList>
              </>
            )}
            
            {validationResult.warnings && validationResult.warnings.length > 0 && (
              <>
                <strong style={{ fontSize: '12px' }}>Warnings:</strong>
                <ValidationList>
                  {validationResult.warnings.map((warning, index) => (
                    <li key={index}>{warning}</li>
                  ))}
                </ValidationList>
              </>
            )}
          </ValidationResults>
        )}

        {validationResult?.valid && (
          <div style={{ marginTop: '12px' }}>
            <Button onClick={openImportModal} disabled={isProcessing} style={{ fontSize: '13px', padding: '6px 12px' }}>
              <FiUpload size={14} style={{ marginRight: '6px' }} />
              Import
            </Button>
          </div>
        )}
      </ConfigSection>

      <Modal isOpen={showImportModal} onClick={() => setShowImportModal(false)}>
        <ModalContent onClick={(e) => e.stopPropagation()}>
          <h2 style={{ marginBottom: '12px', fontSize: '16px' }}>Import Configuration</h2>
          
          <FormGroup>
            <Label style={{ fontSize: '13px' }}>Import Mode</Label>
            <RadioGroup>
              <RadioLabel>
                <input
                  type="radio"
                  name="importMode"
                  value="merge"
                  checked={importMode === 'merge'}
                  onChange={(e) => setImportMode(e.target.value as 'merge')}
                />
                Merge - Add new and update existing
              </RadioLabel>
              <RadioLabel>
                <input
                  type="radio"
                  name="importMode"
                  value="replace"
                  checked={importMode === 'replace'}
                  onChange={(e) => setImportMode(e.target.value as 'replace')}
                />
                Replace - Delete all and import
              </RadioLabel>
            </RadioGroup>
            
            {importMode === 'replace' && (
              <WarningText>
                ⚠️ Warning: This will permanently delete all data!
              </WarningText>
            )}
          </FormGroup>

          <Flex gap="8px" justify="flex-end" style={{ marginTop: '16px' }}>
            <Button
              variant="secondary"
              onClick={() => setShowImportModal(false)}
              disabled={isProcessing}
              style={{ fontSize: '13px', padding: '6px 12px' }}
            >
              <FiX size={14} style={{ marginRight: '6px' }} />
              Cancel
            </Button>
            <Button 
              onClick={handleImport} 
              disabled={isProcessing}
              style={{ fontSize: '13px', padding: '6px 12px' }}
            >
              <FiUpload size={14} style={{ marginRight: '6px' }} />
              {isProcessing ? 'Importing...' : 'Import'}
            </Button>
          </Flex>
        </ModalContent>
      </Modal>
    </>
  );
};
