import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { GIFT_ODDS } from '../constants/game';
import { radii, useTheme } from '../theme/tokens';
import { GiftClaim } from '../types/game';

interface GiftsScreenProps {
  pendingGifts: GiftClaim[];
  completedClaims: Record<string, string>;
  stock: number;
  onSubmitClaim: (claimId: string, fullName: string) => void;
}

interface GiftClaimFormProps {
  claim: GiftClaim;
  onSubmit: (claimId: string, fullName: string) => void;
}

function GiftClaimForm({ claim, onSubmit }: GiftClaimFormProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('Điền đủ họ tên, số điện thoại và địa chỉ.');
      return;
    }
    if (!agreed) {
      setError('Cần đồng ý dùng dữ liệu cá nhân để gửi quà.');
      return;
    }
    setError('');
    onSubmit(claim.id, name.trim());
  };

  return (
    <Card>
      <Text style={[styles.cardTitle, { color: colors.ink }]}>
        {claim.giftEmoji} {claim.giftName}
      </Text>
      <Text style={[styles.mutedText, { color: colors.muted }]}>
        Điền thông tin để nhận quà.
      </Text>

      <Text style={[styles.label, { color: colors.ink }]}>Họ và tên</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Nguyễn Văn A"
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          {
            borderColor: colors.line,
            backgroundColor: colors.bg,
            color: colors.ink,
          },
        ]}
      />

      <Text style={[styles.label, { color: colors.ink }]}>Số điện thoại</Text>
      <TextInput
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        placeholder="09xx xxx xxx"
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          {
            borderColor: colors.line,
            backgroundColor: colors.bg,
            color: colors.ink,
          },
        ]}
      />

      <Text style={[styles.label, { color: colors.ink }]}>Địa chỉ nhận</Text>
      <TextInput
        value={address}
        onChangeText={setAddress}
        placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          {
            borderColor: colors.line,
            backgroundColor: colors.bg,
            color: colors.ink,
          },
        ]}
      />

      <Pressable
        onPress={() => setAgreed((v) => !v)}
        style={styles.checkRow}
      >
        <View
          style={[
            styles.checkbox,
            {
              borderColor: agreed ? colors.roseStrong : colors.line,
              backgroundColor: agreed ? colors.roseStrong : 'transparent',
            },
          ]}
        >
          {agreed && <Text style={styles.checkMark}>✓</Text>}
        </View>
        <Text style={[styles.checkLabel, { color: colors.ink }]}>
          Tôi đồng ý cho Mầm Nhỏ dùng tên, số điện thoại và địa chỉ này chỉ để
          gửi quà.
        </Text>
      </Pressable>

      {Boolean(error) && (
        <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
      )}

      <Button label="Gửi thông tin nhận quà" onPress={handleSubmit} />
    </Card>
  );
}

export function GiftsScreen({
  pendingGifts,
  completedClaims,
  stock,
  onSubmitClaim,
}: GiftsScreenProps) {
  const { colors } = useTheme();

  return (
    <View>
      <Text style={[styles.heading, { color: colors.ink }]}>Quà của bạn</Text>

      {pendingGifts.length === 0 ? (
        <Card>
          <Text style={[styles.cardTitle, { color: colors.ink }]}>
            Chưa có quà thật
          </Text>
          <Text style={[styles.mutedText, { color: colors.muted }]}>
            Nở hoa và mở quà để có cơ hội nhận quà thật.
          </Text>
        </Card>
      ) : (
        pendingGifts.map((claim) => {
          const recipient = completedClaims[claim.id];
          if (recipient) {
            return (
              <Card key={claim.id}>
                <Text style={[styles.cardTitle, { color: colors.ink }]}>
                  {claim.giftEmoji} {claim.giftName}
                </Text>
                <Text style={[styles.body, { color: colors.ink }]}>
                  Đã ghi nhận địa chỉ của{' '}
                  <Text style={styles.bold}>{recipient}</Text>. Đây là bản thử
                  nên không có gì được gửi đi.
                </Text>
              </Card>
            );
          }
          return (
            <GiftClaimForm
              key={claim.id}
              claim={claim}
              onSubmit={onSubmitClaim}
            />
          );
        })
      )}

      <Card>
        <Text style={[styles.cardTitle, { color: colors.ink }]}>
          Tỷ lệ quà khi thu hoạch
        </Text>
        {GIFT_ODDS.map((item) => (
          <View key={item.label} style={styles.oddsRow}>
            <Text style={[styles.oddsLabel, { color: colors.ink }]}>
              {item.label}
            </Text>
            <Text style={[styles.oddsRate, { color: colors.ink }]}>
              {item.rate}
            </Text>
          </View>
        ))}
        <Text style={[styles.oddsNote, { color: colors.muted }]}>
          Quà thật cần chăm ít nhất 20 bông hoa. Kho quà thật còn {stock}; hết
          kho thì bạn nhận hạt giống hoa sưu tầm.
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 22,
    fontWeight: '700',
    marginVertical: 10,
    marginHorizontal: 2,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  mutedText: {
    fontSize: 14,
    lineHeight: 20,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
  },
  bold: {
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: radii.md,
    borderWidth: 2,
    fontSize: 14,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  checkLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
  error: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  oddsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  oddsLabel: {
    fontSize: 14,
  },
  oddsRate: {
    fontSize: 14,
    fontWeight: '700',
  },
  oddsNote: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
});
